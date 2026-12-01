import { createContext, useContext, useState } from 'react';
import { translations as T } from '../i18n/translations.js';

const LangCtx = createContext();
export const useLang = () => useContext(LangCtx);

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'en');

  const switchLang = l => {
    setLang(l);
    localStorage.setItem('lang', l);
    document.documentElement.lang = l;
  };

  const t = key => T[lang]?.[key] || T.en[key] || key;

  return (
    <LangCtx.Provider value={{ lang, switchLang, t }}>
      {children}
    </LangCtx.Provider>
  );
}
