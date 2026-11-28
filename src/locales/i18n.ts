import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'
import en from './lang/en'
import zh from './lang/zh'

export const DEFAULT_LOCALE = 'zh'
export const SUPPORTED_LOCALES = ['zh', 'en'] as const
export type Locale = (typeof SUPPORTED_LOCALES)[number]

const storedLocale = localStorage.getItem('i18nextLng')
const browserLocale = storedLocale ?? navigator.language ?? DEFAULT_LOCALE
const initialLocale: Locale = browserLocale.toLowerCase().startsWith('en')
  ? 'en'
  : DEFAULT_LOCALE

// Set html lang before hydration so browsers don't offer to translate the page.
document.documentElement.lang = initialLocale

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      zh: { translation: zh },
    },
    fallbackLng: DEFAULT_LOCALE,
    supportedLngs: [...SUPPORTED_LOCALES],
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'i18nextLng',
      convertDetectedLanguage: (lng) =>
        lng.toLowerCase().startsWith('en') ? 'en' : DEFAULT_LOCALE,
    },
    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    },
  })

export const { t } = i18n

export default i18n
