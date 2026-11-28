import { useLang } from './i18n.jsx';

export const PHONE = '+919948352815';

export function ContactButtons() {
  const { t } = useLang();
  return (
    <div className="btn-row">
      <a className="btn" href={`tel:${PHONE}`}>📞 {t('call_btn')}</a>
      <a className="btn btn-wa" target="_blank" rel="noopener noreferrer"
        href={`https://wa.me/${PHONE.slice(1)}?text=${encodeURIComponent(t('wa_text'))}`}>💬 {t('wa_btn')}</a>
    </div>
  );
}

