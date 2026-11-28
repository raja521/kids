import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLang } from './i18n.jsx';
import Rules from './rules.js';
import { api } from './api.js';

const TOKEN_KEY = 'vs_admin_token';

function Login({ onLogin }) {
  const { t } = useLang();
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr('');
    const { ok, data } = await api('/api/admin/login', { method: 'POST', body: { username: u, password: p } });
    setBusy(false);
    if (ok) onLogin(data.token); else setErr(data.error || 'err_server');
  }
  return (
    <main className="wrap">
      <form className="card login-box" onSubmit={submit}>
        <h1>{t('adm_title')}</h1>
        <div className="field"><label htmlFor="u">{t('adm_username')}</label>
          <input type="text" id="u" value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" autoCapitalize="none" /></div>
        <div className="field"><label htmlFor="p">{t('adm_password')}</label>
          <input type="password" id="p" value={p} onChange={(e) => setP(e.target.value)} autoComplete="current-password" /></div>
        {err && <div className="alert alert-err">{t(err)}</div>}
        <button className="btn btn-blue" disabled={busy}>{t('adm_login')}</button>
        <p className="center my"><a href="/">🏠 {t('back_home')}</a></p>
      </form>
    </main>
  );
}

const fmtAadhaar = (v) => String(v || '').replace(/(\d{4})(?=\d)/g, '$1 ');
const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

function useSave(token, onSaved, onAuthFail) {
  const { t } = useLang();
  const [msg, setMsg] = useState('');
  async function save(id, body) {
    const { ok, status, data } = await api(`/api/admin/applications/${id}`, { method: 'PATCH', body, token });
    if (status === 401) return onAuthFail();
    if (ok) { onSaved(data.application); setMsg(t('adm_saved')); setTimeout(() => setMsg(''), 1500); }
    else setMsg(t(data.error || 'err_server'));
  }
  return { save, msg };
}

function StatusSelect({ value, onChange }) {
  const { t } = useLang();
  return (
    <select className={`status-select st-${value}`} value={value} onChange={(e) => onChange(e.target.value)} aria-label="status">
      {Rules.STATUSES.map((s) => <option key={s} value={s}>{t('s_' + s)}</option>)}
    </select>
  );
}

async function deleteApp(a, token, t, onDeleted, onAuthFail) {
  if (!window.confirm(t('adm_delete_confirm', { name: a.student_name, ref: a.ref }))) return;
  const { ok, status, data } = await api(`/api/admin/applications/${a._id}`, { method: 'DELETE', token });
  if (status === 401) return onAuthFail();
  if (ok || status === 404) onDeleted(a._id);
  else window.alert(t(data.error || 'err_server'));
}

function DetailsModal({ a, token, onSaved, onDeleted, onAuthFail, onClose }) {
  const { t } = useLang();
  const [note, setNote] = useState(a.note || '');
  const { save, msg } = useSave(token, onSaved, onAuthFail);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);

  const sd = a.score_detail || {};
  const groups = [
    ['sec_student', [
      ['f_student_name', a.student_name], ['f_gender', t('g_' + a.gender)], ['f_age', a.age],
      ['f_class', t('class_n', { n: a.class_name })], ['f_school', a.school], ['f_village', a.village],
      ['adm_aadhaar', fmtAadhaar(a.aadhaar)],
    ]],
    ['sec_parents', [
      ['f_father_name', `${a.father_name || '—'} (${t('st_' + a.father_status)})`],
      ['f_mother_name', `${a.mother_name || '—'} (${t('st_' + a.mother_status)})`],
      ['f_guardian_name', a.guardian_name ? `${a.guardian_name} (${a.guardian_relation})` : '—'],
      ['f_occupation', t('occ_' + a.occupation)],
      ['f_phone', <a key="p" href={`tel:${a.phone}`}>{a.phone}</a>],
    ]],
    ['sec_family', [
      ['f_family_members', a.family_members], ['f_children_in_school', a.children_in_school], ['f_income', t('inc_' + a.income)],
    ]],
  ];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h2 id="modal-title">{a.student_name}</h2>
            <p className="app-meta">{t('app_no')} {a.ref} · {t('adm_applied')}: {fmtDate(a.createdAt)}</p>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="modal-body">
          <div className="pts-box">
            <div className="pts-head">
              <div className={`score${a.score >= 60 ? ' hi' : ''}`}>{a.score}</div>
              <div><b>{t('pts_title')}</b><div className="note">{t('pts_hint')}</div></div>
            </div>
            <table className="pts-table">
              <tbody>
                {[
                  ['pts_income', t('inc_' + a.income), sd.income, 40],
                  ['pts_parents', t('cat_' + a.category), sd.parents, 35],
                  ['pts_children', t('pts_kids', { n: a.children_in_school }), sd.children, 20],
                  ['pts_work', t('occ_' + a.occupation), sd.work, 5],
                ].map(([k, why, got, max]) => (
                  <tr key={k}>
                    <th>{t(k)}</th>
                    <td>{why}</td>
                    <td className="pts-num"><b>{got ?? 0}</b> / {max}</td>
                  </tr>
                ))}
                <tr className="pts-total">
                  <th colSpan={2}>{t('pts_total')}</th>
                  <td className="pts-num"><b>{a.score}</b> / 100</td>
                </tr>
              </tbody>
            </table>
          </div>
          {groups.map(([title, rows]) => (
            <section key={title}>
              <h3 className="modal-sec">{t(title)}</h3>
              <dl className="kv">
                {rows.map(([k, v]) => <div key={k} className="kv-row"><dt>{t(k)}</dt><dd>{v}</dd></div>)}
              </dl>
            </section>
          ))}
          <h3 className="modal-sec">{t('adm_status')}</h3>
          <StatusSelect value={a.status} onChange={(s) => save(a._id, { status: s })} />
          <h3 className="modal-sec">{t('adm_note')}</h3>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('adm_note')} maxLength={1000} rows={3} />
        </div>
        <div className="modal-foot">
          <span className="note">{msg}</span>
          <button className="btn btn-danger btn-sm" onClick={() => deleteApp(a, token, t, onDeleted, onAuthFail)}>🗑 {t('adm_delete')}</button>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>{t('adm_close')}</button>
          <button className="btn btn-blue btn-sm" onClick={() => save(a._id, { note })}>{t('adm_save')}</button>
        </div>
      </div>
    </div>
  );
}

function AppRow({ a, i, token, onSaved, onDeleted, onAuthFail, onOpen }) {
  const { t } = useLang();
  const { save, msg } = useSave(token, onSaved, onAuthFail);
  return (
    <tr>
      <td className="num">{i + 1}</td>
      <td><span className={`score score-sm${a.score >= 60 ? ' hi' : ''}`}>{a.score}</span></td>
      <td><b>{a.student_name}</b><div className="sub">{t('app_no')} {a.ref}</div></td>
      <td>{a.class_name}</td>
      <td className="nowrap">{fmtAadhaar(a.aadhaar)}</td>
      <td className="nowrap"><a href={`tel:${a.phone}`}>{a.phone}</a></td>
      <td>{t('cat_' + a.category)}</td>
      <td className="nowrap">{t('inc_' + a.income)}</td>
      <td><StatusSelect value={a.status} onChange={(s) => save(a._id, { status: s })} />{msg && <div className="sub ok">{msg}</div>}</td>
      <td className="nowrap">{fmtDate(a.createdAt)}</td>
      <td>
        <div className="row-actions">
          <button className="btn btn-blue btn-sm nowrap" onClick={onOpen}>{t('adm_details')}</button>
          <button className="btn btn-danger btn-sm icon-btn" title={t('adm_delete')} aria-label={t('adm_delete')}
            onClick={() => deleteApp(a, token, t, onDeleted, onAuthFail)}>🗑</button>
        </div>
      </td>
    </tr>
  );
}

export default function Admin() {
  const { t } = useLang();
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || '');
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState(null);

  const logout = () => { sessionStorage.removeItem(TOKEN_KEY); setToken(''); setApps([]); };
  const login = (tk) => { sessionStorage.setItem(TOKEN_KEY, tk); setToken(tk); };

  async function load() {
    setLoading(true); setErr('');
    const { ok, status, data } = await api('/api/admin/applications', { token });
    setLoading(false);
    if (status === 401) return logout();
    if (ok) setApps(data.applications); else setErr(data.error || 'err_server');
  }
  useEffect(() => { if (token) load(); }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const counts = useMemo(() => {
    const c = { all: apps.length };
    for (const s of Rules.STATUSES) c[s] = apps.filter((a) => a.status === s).length;
    return c;
  }, [apps]);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return apps.filter((a) => (filter === 'all' || a.status === filter) &&
      (!q || [a.student_name, a.village, a.ref, a.phone, a.school, a.aadhaar].some((v) => String(v || '').toLowerCase().includes(q))));
  }, [apps, filter, search]);

  const updateOne = (u) => setApps((list) => list.map((x) => (x._id === u._id ? u : x)));
  const removeOne = (id) => { setApps((list) => list.filter((x) => x._id !== id)); setOpenId((o) => (o === id ? null : o)); };
  const closeModal = useCallback(() => setOpenId(null), []);
  const openApp = apps.find((a) => a._id === openId);

  if (!token) return <Login onLogin={login} />;

  return (
    <main className="wrap adm-page">
      <div className="adm-bar">
        <h1 style={{ margin: 0, flex: 1 }}>{t('adm_title')}</h1>
        <a className="btn btn-ghost btn-sm" href="/">🏠 {t('nav_home')}</a>
        <button className="btn btn-ghost btn-sm" onClick={load} disabled={loading}>{t('adm_refresh')}</button>
        <button className="btn btn-blue btn-sm" onClick={logout}>{t('adm_logout')}</button>
      </div>
      <div className="stats">
        {['all', ...Rules.STATUSES].map((s) => (
          <button key={s} className="stat" aria-pressed={filter === s} onClick={() => setFilter(s)}>
            {s === 'all' ? t('adm_total') : t('s_' + s)}: <b>{counts[s]}</b>
          </button>
        ))}
      </div>
      <div className="adm-bar">
        <input type="search" placeholder={t('adm_search')} value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {err && <div className="alert alert-err">{t(err)}</div>}
      {!loading && shown.length === 0 && <p className="note">{t('adm_empty')}</p>}
      {shown.length > 0 && (
        <div className="table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>#</th><th>{t('adm_score')}</th><th>{t('f_student_name')}</th><th>{t('f_class')}</th>
                <th>{t('adm_aadhaar')}</th><th>{t('f_phone')}</th><th>{t('adm_category')}</th><th>{t('f_income')}</th>
                <th>{t('adm_status')}</th><th>{t('adm_applied')}</th><th></th>
              </tr>
            </thead>
            <tbody>
              {shown.map((a, i) => (
                <AppRow key={a._id} a={a} i={i} token={token} onAuthFail={logout} onSaved={updateOne} onDeleted={removeOne} onOpen={() => setOpenId(a._id)} />
              ))}
            </tbody>
          </table>
        </div>
      )}
      {openApp && (
        <DetailsModal key={openApp._id} a={openApp} token={token} onAuthFail={logout} onSaved={updateOne} onDeleted={removeOne} onClose={closeModal} />
      )}
    </main>
  );
}
