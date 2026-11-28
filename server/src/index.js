'use strict';
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');
const Rules = require('./rules');

const { PORT = 5000, MONGO_URI, CLIENT_ORIGIN = 'http://localhost:5173',
  ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;

if (!MONGO_URI || !ADMIN_USERNAME || !ADMIN_PASSWORD) {
  console.error('Missing values in server/.env (MONGO_URI, ADMIN_USERNAME, ADMIN_PASSWORD)');
  process.exit(1);
}

/* ---------- Model ---------- */
const appSchema = new mongoose.Schema({
  ref: { type: String, unique: true, index: true },
  student_name: String, gender: String, age: Number, school: String, class_name: String, village: String,
  aadhaar: { type: String, unique: true, required: true },
  father_name: String, father_status: String, mother_name: String, mother_status: String,
  guardian_name: String, guardian_relation: String, occupation: String, phone: String,
  family_members: Number, children_in_school: Number, income: String,
  consent_at: Date,
  score: { type: Number, index: true },
  score_detail: Object,
  category: String,
  status: { type: String, enum: Rules.STATUSES, default: 'new' },
  note: { type: String, default: '' },
}, { timestamps: true });
const Application = mongoose.model('Application', appSchema);
const DUPLICATE = { error: 'err_duplicate', fields: { aadhaar: 'err_duplicate' } };

// 5-digit unique application number (10000–99999)
async function newRef() {
  for (;;) {
    const r = String(crypto.randomInt(10000, 100000));
    if (!(await Application.exists({ ref: r }))) return r;
  }
}

/* ---------- App ---------- */
const app = express();
app.set('trust proxy', 1); // Render/hosting proxy: get the real visitor IP for rate limits
app.use(helmet());
app.use(cors({ origin: CLIENT_ORIGIN.split(',').map((s) => s.trim()) }));
app.use(express.json({ limit: '20kb' }));
app.use('/api', (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

const applyLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 20, message: { error: 'err_rate' } });
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, message: { error: 'err_rate' } });

app.get('/api/health', (req, res) => res.json({ ok: true, db: mongoose.connection.readyState === 1 }));

// Public: submit application
app.post('/api/applications', applyLimiter, async (req, res, next) => {
  try {
    if (req.body && req.body.website) return res.status(201).json({ ref: String(crypto.randomInt(10000, 100000)) }); // bot honeypot
    const a = Rules.normalize(req.body);
    const fields = Rules.validate(a);
    if (Object.keys(fields).length) return res.status(400).json({ error: 'err_form', fields });

    if (await Application.exists({ aadhaar: a.aadhaar })) return res.status(409).json(DUPLICATE);

    const s = Rules.score(a);
    const { consent, ...rest } = a;
    const doc = await Application.create({
      ...rest, ref: await newRef(), age: +a.age, family_members: +a.family_members, children_in_school: +a.children_in_school,
      consent_at: new Date(), score: s.total, score_detail: s, category: Rules.category(a),
    });
    res.status(201).json({ ref: doc.ref });
  } catch (e) {
    if (e.code === 11000 && e.keyPattern?.aadhaar) return res.status(409).json(DUPLICATE);
    next(e);
  }
});

// Admin login — simple in-memory sessions (8 hours). Restarting the server logs the admin out.
const SESSION_MS = 8 * 60 * 60 * 1000;
const sessions = new Map();
app.post('/api/admin/login', loginLimiter, (req, res) => {
  const { username = '', password = '' } = req.body || {};
  const eq = (x, y) => { const a = Buffer.from(String(x)), b = Buffer.from(String(y)); return a.length === b.length && crypto.timingSafeEqual(a, b); };
  if (!(eq(username, ADMIN_USERNAME) & eq(password, ADMIN_PASSWORD))) return res.status(401).json({ error: 'err_login' });
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, Date.now() + SESSION_MS);
  res.json({ token });
});

function auth(req, res, next) {
  const t = (req.headers.authorization || '').replace(/^Bearer /, '');
  const exp = sessions.get(t);
  if (exp && exp > Date.now()) return next();
  sessions.delete(t);
  res.status(401).json({ error: 'err_auth' });
}

// Admin: list
app.get('/api/admin/applications', auth, async (req, res, next) => {
  try {
    const list = await Application.find().sort({ score: -1, createdAt: 1 }).lean();
    res.json({ applications: list });
  } catch (e) { next(e); }
});

// Admin: permanently delete an application
app.delete('/api/admin/applications/:id', auth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'err_not_found' });
    const doc = await Application.findByIdAndDelete(req.params.id).lean();
    if (!doc) return res.status(404).json({ error: 'err_not_found' });
    console.log(`Deleted application ${doc.ref} (${doc.student_name})`);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// Admin: update status / note
app.patch('/api/admin/applications/:id', auth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'err_not_found' });
    const upd = {};
    if (req.body.status !== undefined) {
      if (!Rules.STATUSES.includes(req.body.status)) return res.status(400).json({ error: 'err_status' });
      upd.status = req.body.status;
    }
    if (req.body.note !== undefined) upd.note = String(req.body.note).slice(0, 1000);
    const doc = await Application.findByIdAndUpdate(req.params.id, upd, { new: true }).lean();
    if (!doc) return res.status(404).json({ error: 'err_not_found' });
    res.json({ application: doc });
  } catch (e) { next(e); }
});

app.use((req, res) => res.status(404).json({ error: 'err_not_found' }));
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed' || err.type === 'entity.too.large') return res.status(400).json({ error: 'err_server' });
  console.error(err);
  res.status(500).json({ error: 'err_server' });
});

mongoose.connect(MONGO_URI, { dbName: process.env.DB_NAME || 'scholarship' })
  .then(() => app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`)))
  .catch((e) => { console.error('MongoDB connection failed:', e.message); process.exit(1); });

module.exports = app;
