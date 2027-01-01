import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en.json';
import si from './locales/si.json';
import ta from './locales/ta.json';
import {
  ensureWindowUrlHasLanguage,
  normalizeLangCode,
  switchLanguageInUrl,
} from './langRouting';

// Normalize initial browser URL to include /{en|si|ta}/ and extract the active URL language
const initialUrlLanguage = ensureWindowUrlHasLanguage();

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      si: { translation: si },
      ta: { translation: ta },
    },
    lng: initialUrlLanguage,
    fallbackLng: 'en',
    supportedLngs: ['en', 'si', 'ta'],
    interpolation: {
      escapeValue: false, // React already escapes
    },
    detection: {
      order: ['path', 'localStorage', 'navigator'],
      lookupFromPathIndex: 0,
      caches: ['localStorage'],
      lookupLocalStorage: 'i18nextLng',
    },
  });

// Keep the URL language prefix synchronized whenever i18n.changeLanguage() is invoked anywhere
i18n.on('languageChanged', (lng: string) => {
  const normalized = normalizeLangCode(lng);
  switchLanguageInUrl(normalized);
});

export default i18n;
