import { createContext, useContext, useEffect, useState } from 'react';
import dict from './i18n.json';

const LangCtx = createContext(null);

export function LangProvider({ children }) {
  // Always opens in Telugu; the header button switches to English.
  const [lang, setLang] = useState('te');
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const t = (key, vars) => {
    let s = dict[lang][key] ?? dict.te[key] ?? key;
    if (vars) for (const k in vars) s = s.replace(`{${k}}`, vars[k]);
    return s;
  };
  const toggle = () => setLang((l) => (l === 'te' ? 'en' : 'te'));
  return <LangCtx.Provider value={{ lang, t, toggle }}>{children}</LangCtx.Provider>;
}
export const useLang = () => useContext(LangCtx);
