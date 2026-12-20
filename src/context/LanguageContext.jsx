import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const LanguageContext = createContext(null);
const translations = {
  en: { about: 'About us', plans: 'Plans', features: 'Features', faq: 'FAQ', contact: 'Contact us', login: 'Login', signup: 'Signup', dashboard: 'Dashboard', signout: 'Sign out', language: 'Language' },
  es: { about: 'Acerca de', plans: 'Planes', features: 'Funciones', faq: 'Preguntas', contact: 'Contacto', login: 'Iniciar sesión', signup: 'Registrarse', dashboard: 'Panel', signout: 'Cerrar sesión', language: 'Idioma' },
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => localStorage.getItem('bayhash-language') || 'en');
  useEffect(() => {
    localStorage.setItem('bayhash-language', language);
    document.documentElement.lang = language;
  }, [language]);
  const value = useMemo(() => ({
    language,
    setLanguage,
    t: (key) => translations[language]?.[key] || translations.en[key] || key,
  }), [language]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
