import { useEffect, useRef, useState } from 'react';
import { useLang } from './i18n.jsx';
import Rules from './rules.js';
import { api } from './api.js';
import { ContactButtons } from './Contact.jsx';

const DRAFT_KEY = 'vs_draft';
const EMPTY = {
  student_name: '', gender: '', age: '', school: '', class_name: '', village: 'Rentala', aadhaar: '',
  father_name: '', father_status: '', mother_name: '', mother_status: '', guardian_name: '', guardian_relation: '',
  occupation: '', phone: '',
  family_members: '', children_in_school: '', income: '', consent: false, website: '',
};

function loadDraft() {
  try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}'), aadhaar: '', consent: false }; }
  catch { return EMPTY; }
}

export default function ApplyForm() {
  const { t, lang } = useLang();
  const [f, setF] = useState(loadDraft);
  const [errors, setErrors] = useState({});
  const [formErr, setFormErr] = useState('');
  const [sending, setSending] = useState(false);
  const [doneRef, setDoneRef] = useState('');
  const formRef = useRef(null);

  // Save draft on this device (never the Aadhaar number)
  useEffect(() => {
    const { aadhaar, consent, website, ...rest } = f;
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(rest)); } catch { /* ignore */ }
  }, [f]);

  const set = (name, value) => {
    setF((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((e) => { const n = { ...e }; delete n[name]; return n; });
  };
  const onChange = (e) => {
    const { name, type, checked } = e.target;
    let value = type === 'checkbox' ? checked : e.target.value;
    if (['age', 'family_members', 'children_in_school'].includes(name)) value = value.replace(/\D/g, '');
    if (name === 'phone') value = value.replace(/[^\d+]/g, '');
    if (name === 'aadhaar') value = value.replace(/\D/g, '').slice(0, 12).replace(/(\d{4})(?=\d)/g, '$1 ');
    set(name, value);
  };

  const bothAbsent = ['deceased', 'away'].includes(f.father_status) && ['deceased', 'away'].includes(f.mother_status);

  async function submit(e) {
    e.preventDefault();
    setFormErr('');
    const errs = Rules.validate(Rules.normalize(f));
    setErrors(errs);
    if (Object.keys(errs).length) {
      setFormErr('err_form');
      setTimeout(() => formRef.current?.querySelector('.invalid input, .invalid select')?.focus(), 0);
      return;
    }
    setSending(true);
    const { ok, data } = await api('/api/applications', { method: 'POST', body: { ...f, lang } });
    setSending(false);
    if (ok) {
      try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
      setDoneRef(data.ref);
      window.scrollTo(0, 0);
      return;
    }
    if (data.fields) {
      setErrors(data.fields);
      setTimeout(() => formRef.current?.querySelector('.invalid input, .invalid select')?.focus(), 0);
    }
    setFormErr(data.error || 'err_server');
  }

  if (doneRef) {
    return (
      <main className="wrap center">
        <div className="big-check"><svg width="48" height="48" viewBox="0 0 24 24"><path fill="#fff" d="M9 16.2l-3.5-3.5L4 14.2l5 5 11-11-1.4-1.4z" /></svg></div>
        <h1>{t('thanks_title')}</h1>
        <p>{t('thanks_sub')}</p>
        <div className="ref-box">
          <div>{t('thanks_ref')}</div>
          <div className="ref-code">{doneRef}</div>
          <div className="note">{t('thanks_ref_hint')}</div>
        </div>
        <div className="card" style={{ textAlign: 'left' }}>
          <h2>{t('thanks_next_title')}</h2>
          <ol className="steps"><li>{t('thanks_next_1')}</li><li>{t('thanks_next_2')}</li></ol>
        </div>
        <div className="card contact-card">
          <h3>{t('thanks_contact')}</h3>
          <p className="contact-name">{t('contact_name')}</p>
          <p className="contact-phone">+91 99483 52815</p>
          <ContactButtons />
        </div>
        <button className="btn btn-ghost" onClick={() => { setF({ ...EMPTY }); setErrors({}); setDoneRef(''); }}>{t('another_btn')}</button>
      </main>
    );
  }

  const Field = ({ name, label, required, hint, children }) => (
    <div className={`field${errors[name] ? ' invalid' : ''}`}>
      <label className={required ? 'req' : ''} htmlFor={name}>{t(label)}</label>
      {children}
      {hint && <div className="hint">{t(hint)}</div>}
      <div className="err-msg" role="alert">{errors[name] && t(errors[name])}</div>
    </div>
  );
  const Choices = ({ name, label, options, prefix, stack }) => (
    <div className={`field${errors[name] ? ' invalid' : ''}`}>
      <span className="label req">{t(label)}</span>
      <div className={`choices${stack ? ' stack' : ''}`} role="radiogroup">
        {options.map((o) => (
          <label key={o}><input type="radio" name={name} value={o} checked={f[name] === o} onChange={onChange} />{t(prefix + o)}</label>
        ))}
      </div>
      <div className="err-msg" role="alert">{errors[name] && t(errors[name])}</div>
    </div>
  );
  const text = (name, extra = {}) => <input type="text" id={name} name={name} value={f[name]} onChange={onChange} maxLength={100} {...extra} />;
  const num = (name, max = 2) => <input type="tel" inputMode="numeric" id={name} name={name} value={f[name]} onChange={onChange} maxLength={max} />;

  return (
    <main>
      <section className="form-banner">
        <div className="wrap">
          <a href="/" className="back-link">← {t('nav_home')}</a>
          <h1>{t('form_title')}</h1>
          <p>✏️ {t('form_banner')} · ₹2,400 {t('amount_per')}</p>
        </div>
      </section>

      <form className="wrap" ref={formRef} onSubmit={submit} noValidate>
        <div className="form-head">
          <p className="note">{t('form_intro')}</p>
          <p className="warn">⚠ {t('free_warn')}</p>
        </div>

        <fieldset>
          <legend>{t('sec_student')}</legend>
          {Field({ name: 'student_name', label: 'f_student_name', required: true, children: text('student_name') })}
          {Choices({ name: 'gender', label: 'f_gender', options: Rules.GENDERS, prefix: 'g_' })}
          <div className="row2">
            {Field({ name: 'age', label: 'f_age', required: true, children: num('age') })}
            {Field({
              name: 'class_name', label: 'f_class', required: true, children: (
                <select id="class_name" name="class_name" value={f.class_name} onChange={onChange}>
                  <option value="">{t('select')}</option>
                  {Rules.CLASSES.map((c) => <option key={c} value={c}>{t('class_n', { n: c })}</option>)}
                </select>
              ),
            })}
          </div>
          {Field({ name: 'school', label: 'f_school', required: true, children: text('school', { maxLength: 150 }) })}
          {Field({ name: 'village', label: 'f_village', required: true, children: text('village', { maxLength: 80 }) })}
          {Field({
            name: 'aadhaar', label: 'f_aadhaar', required: true, hint: 'h_aadhaar',
            children: <input type="tel" inputMode="numeric" id="aadhaar" name="aadhaar" value={f.aadhaar} onChange={onChange} maxLength={14} autoComplete="off" placeholder="0000 0000 0000" />,
          })}
        </fieldset>

        <fieldset>
          <legend>{t('sec_parents')}</legend>
          {Choices({ name: 'father_status', label: 'f_father_status', options: Rules.PARENT_STATUS, prefix: 'st_' })}
          {Field({ name: 'father_name', label: 'f_father_name', required: f.father_status === 'alive', children: text('father_name') })}
          <div className="parent-box">
            {Choices({ name: 'mother_status', label: 'f_mother_status', options: Rules.PARENT_STATUS, prefix: 'st_' })}
            {Field({ name: 'mother_name', label: 'f_mother_name', required: f.mother_status === 'alive', children: text('mother_name') })}
          </div>
          <div className="parent-box">
            <p className="hint">{t('h_guardian')}</p>
            <div className="row2">
              {Field({ name: 'guardian_name', label: 'f_guardian_name', required: bothAbsent, children: text('guardian_name') })}
              {Field({ name: 'guardian_relation', label: 'f_guardian_relation', required: bothAbsent, children: text('guardian_relation', { maxLength: 50, placeholder: t('p_guardian_relation') }) })}
            </div>
          </div>
          <div className="parent-box">
            {Field({
              name: 'occupation', label: 'f_occupation', required: true, children: (
                <select id="occupation" name="occupation" value={f.occupation} onChange={onChange}>
                  <option value="">{t('select')}</option>
                  {Rules.OCCUPATIONS.map((o) => <option key={o} value={o}>{t('occ_' + o)}</option>)}
                </select>
              ),
            })}
            {Field({ name: 'phone', label: 'f_phone', required: true, hint: 'h_phone', children: <input type="tel" inputMode="numeric" id="phone" name="phone" value={f.phone} onChange={onChange} maxLength={13} placeholder="98765 43210" /> })}
          </div>
        </fieldset>

        <fieldset>
          <legend>{t('sec_family')}</legend>
          <div className="row2">
            {Field({ name: 'family_members', label: 'f_family_members', required: true, children: num('family_members') })}
            {Field({ name: 'children_in_school', label: 'f_children_in_school', required: true, children: num('children_in_school') })}
          </div>
          {Choices({ name: 'income', label: 'f_income', options: Rules.INCOMES, prefix: 'inc_', stack: true })}
        </fieldset>

        <div className={`field consent-wrap${errors.consent ? ' invalid' : ''}`}>
          <label className="consent"><input type="checkbox" name="consent" checked={f.consent} onChange={onChange} /><span>{t('f_consent')}</span></label>
          <div className="err-msg" role="alert">{errors.consent && t(errors.consent)}</div>
        </div>

        <div className="hp" aria-hidden="true"><input type="text" name="website" tabIndex={-1} autoComplete="off" value={f.website} onChange={onChange} /></div>

        {formErr && <div className="alert alert-err" role="alert">{t(formErr)}</div>}

        <button className="btn" type="submit" disabled={sending}>{sending ? t('sending') : t('submit_btn')}</button>
        <p className="note center my">{t('privacy')}</p>

        <div className="card contact-card">
          <h2>{t('contact_title')}</h2>
          <p className="contact-name">{t('contact_name')}</p>
          <p className="contact-rel">{t('contact_rel')}</p>
          <p className="contact-phone"><a href="tel:+919948352815">+91 99483 52815</a></p>
          <ContactButtons />
        </div>
      </form>
    </main>
  );
}
