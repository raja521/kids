import { LangProvider, useLang } from './i18n.jsx';
import ApplyForm from './ApplyForm.jsx';
import Admin from './Admin.jsx';
import Landing from './Landing.jsx';
import { PHONE } from './Contact.jsx';
function Header() {
  const { t, toggle } = useLang();
  return (
    <header className="top">
      <div className="wrap wrap-wide">
        <a className="brand" href="/">
          <span className="brand-mark">
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9l10-5 10 5-10 5z" fill="#1E3A8A" /><path d="M6 11.5v4.5c0 2 3 3.5 6 3.5s6-1.5 6-3.5v-4.5l-6 3z" fill="#fff" /></svg>
          </span>
          <span className="brand-name">{t('site_name')}</span>
        </a>
        <a className="admin-link" href="/admin" title={t('admin_link')}>🔐 <span>{t('admin_link')}</span></a>
        <button className="lang-btn" type="button" onClick={toggle}>{t('lang_btn')}</button>
      </div>
    </header>
  );
}

function Footer() {
  const { t } = useLang();
  return (
    <footer>
      <div className="wrap">
        <nav><a href="/">{t('nav_home')}</a><a href="/apply">{t('nav_apply')}</a><a href="/admin">🔐 {t('admin_link')}</a></nav>
        {t('contact_name')} ({t('contact_rel')}) · <a href={`tel:${PHONE}`}>+91 99483 52815</a>
      </div>
    </footer>
  );
}

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const page = path.startsWith('/admin') ? <Admin /> : path.startsWith('/apply') ? <ApplyForm /> : <Landing />;
  return (
    <LangProvider>
      <Header />
      {page}
      <Footer />
    </LangProvider>
  );
}
