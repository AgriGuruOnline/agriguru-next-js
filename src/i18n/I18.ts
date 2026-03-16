'use client';

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { I18N_MESSAGES } from './config';

// Pre-structure resources for i18next
const resources = {
  en: { translation: I18N_MESSAGES.en },
  ar: { translation: I18N_MESSAGES.ar },
  fr: { translation: I18N_MESSAGES.fr },
  zh: { translation: I18N_MESSAGES.zh },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    lng: typeof window !== 'undefined' ? (localStorage.getItem('i18nextLng') || 'en') : 'en',
    fallbackLng: 'en',
    supportedLngs: ['en', 'ar', 'fr', 'zh'],
    load: 'languageOnly',
    defaultNS: 'translation',
    ns: ['translation'],
    debug: false,
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'cookie'], // Removed 'navigator' to ensure English default
      caches: ['localStorage', 'cookie'],
    },
    react: {
      useSuspense: false,
    },
  });

export default i18n;
