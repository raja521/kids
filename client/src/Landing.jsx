import { useLang } from './i18n.jsx';
import SchoolScene from './SchoolScene.jsx';
import { ContactButtons } from './Contact.jsx';

export default function Landing() {
  const { t } = useLang();
  const uses = [['📚', 'use_books'], ['👕', 'use_uniform'], ['🎒', 'use_bag'], ['👟', 'use_shoes'], ['✏️', 'use_pens'], ['🏫', 'use_fees']];
  const elig = [['👨‍👩‍👧', 'elig_1'], ['🤱', 'elig_2'], ['🤲', 'elig_3']];
  return (
    <main>
      <section className="land-hero">
        <div className="wrap land-grid">
          <div>
            <span className="badge">📍 {t('land_badge')}</span>
            <h1>{t('home_headline')}</h1>
            <p className="lead">{t('home_sub')}</p>
            <a className="btn btn-big" href="/apply">{t('apply_btn')} →</a>
          </div>
          <SchoolScene />
        </div>
      </section>

      <div className="wrap">
        <div className="stats-strip">
          <div className="stat-tile st-1"><b>₹2,400</b><span>{t('stat_year')}</span></div>
          <div className="stat-tile st-2"><b>100%</b><span>{t('stat_free')}</span></div>
          <div className="stat-tile st-3"><b>⏱ 5</b><span>{t('stat_time')}</span></div>
        </div>

        <section className="section">
          <h2 className="sec-title">{t('elig_title')}</h2>
          <div className="elig-grid">
            {elig.map(([icon, k]) => <div key={k} className="elig-card"><span className="elig-icon">{icon}</span><p>{t(k)}</p></div>)}
          </div>
          <div className="must">🏫 {t('elig_must')}</div>
        </section>

        <section className="section">
          <h2 className="sec-title">{t('uses_title')}</h2>
          <div className="uses-grid">
            {uses.map(([icon, k]) => <div key={k} className="use-tile"><span>{icon}</span>{t(k)}</div>)}
          </div>
        </section>

        <section className="section">
          <h2 className="sec-title">{t('how_title')}</h2>
          <div className="how-grid">
            {['how_1', 'how_2', 'how_3'].map((k, i) => (
              <div key={k} className="how-card"><span className="how-num">{i + 1}</span><p>{t(k)}</p></div>
            ))}
          </div>
          <div className="card ready-card">
            <h3>📋 {t('ready_title')}</h3>
            <ul className="list">
              {['ready_1', 'ready_2', 'ready_3'].map((k) => <li key={k}><span className="tick">✓</span>{t(k)}</li>)}
            </ul>
          </div>
        </section>

        <blockquote className="quote">“{t('quote')}”</blockquote>

        <p className="warn">⚠ {t('free_warn')}</p>

        <section className="cta-box">
          <h2>{t('cta_title')}</h2>
          <p>{t('cta_sub')}</p>
          <a className="btn btn-big btn-yellow" href="/apply">{t('apply_btn')} →</a>
        </section>

        <div className="card contact-card">
          <h2>{t('contact_title')}</h2>
          <p className="contact-name">{t('contact_name')}</p>
          <p className="contact-rel">{t('contact_rel')}</p>
          <p className="contact-phone"><a href="tel:+919948352815">+91 99483 52815</a></p>
          <ContactButtons />
        </div>
        <p className="note center">🔒 {t('privacy')}</p>
      </div>
    </main>
  );
}
