import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import translations from '../data/translations.json';
import { STORAGE_KEYS, readStorage, writeStorage } from '../utils/storage';

const LanguageContext = createContext(null);

const LANGUAGES = [
  { code: 'km', label: 'ខ្មែរ', short: 'KM' },
  { code: 'en', label: 'English', short: 'EN' },
];

const DEFAULT_LANGUAGE = 'km';

function lookup(dict, path) {
  if (!dict) return undefined;
  return String(path)
    .split('.')
    .reduce((acc, key) => (acc && typeof acc === 'object' ? acc[key] : undefined), dict);
}

function interpolate(template, vars) {
  if (!vars) return template;
  return Object.keys(vars).reduce(
    (text, key) => text.split(`{${key}}`).join(String(vars[key])),
    template,
  );
}

function getInitialLanguage() {
  const saved = readStorage(STORAGE_KEYS.language, null);
  return saved === 'en' || saved === 'km' ? saved : DEFAULT_LANGUAGE;
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(getInitialLanguage);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.language, lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next) => {
    setLangState(next === 'en' ? 'en' : 'km');
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'km' ? 'en' : 'km'));
  }, []);

  const value = useMemo(() => {
    const dict = translations[lang] ?? translations.en;

    /** t('checkout.title') → localised string, with English fallback. */
    const t = (path, vars) => {
      let result = lookup(dict, path);
      if (result === undefined || result === null) result = lookup(translations.en, path);
      if (result === undefined || result === null) return path;
      if (typeof result !== 'string') return result;
      return interpolate(result, vars);
    };

    /** pick(product, 'name') → product.name_km / product.name_en */
    const pick = (entity, field = 'name') => {
      if (!entity) return '';
      return entity[`${field}_${lang}`] ?? entity[`${field}_en`] ?? '';
    };

    return { lang, setLang, toggleLang, t, pick, languages: LANGUAGES };
  }, [lang, setLang, toggleLang]);

  return createElement(LanguageContext.Provider, { value }, children);
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside <LanguageProvider>');
  return context;
}
