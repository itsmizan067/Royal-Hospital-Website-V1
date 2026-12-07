import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { pickLang, readLangCookie } from '../utils/i18n.js';

const LanguageContext = createContext({
  lang: 'en',
  isBn: false,
  setLang: () => {},
  toggleLang: () => {},
  L: (en) => en,
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    if (typeof document === 'undefined') return 'en';
    return readLangCookie(document.cookie || '');
  });

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = lang;
    // Non-sensitive UI preference cookie (never auth tokens)
    document.cookie = `royal_ui_lang=${lang}; Path=/; Max-Age=31536000; SameSite=Lax`;
  }, [lang]);

  const setLang = useCallback((next) => {
    setLangState(next === 'bn' ? 'bn' : 'en');
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'en' ? 'bn' : 'en'));
  }, []);

  const L = useCallback((en, bn) => pickLang(lang, en, bn), [lang]);

  const value = useMemo(
    () => ({
      lang,
      isBn: lang === 'bn',
      setLang,
      toggleLang,
      L,
    }),
    [lang, setLang, toggleLang, L]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
