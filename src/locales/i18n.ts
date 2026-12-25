import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'
import ar from './lang/ar'
import en from './lang/en'
import zh from './lang/zh'

export const DEFAULT_LOCALE = 'zh'
export const SUPPORTED_LOCALES = ['zh', 'en', 'ar'] as const
export type Locale = (typeof SUPPORTED_LOCALES)[number]

const RTL_LANGUAGES = new Set(['ar', 'fa', 'he', 'ur'])

/** Text direction for a locale id such as `ar-EG`. */
export function localeDirection(lang: string): 'ltr' | 'rtl' {
  return RTL_LANGUAGES.has(lang.split('-')[0]?.toLowerCase() ?? '')
    ? 'rtl'
    : 'ltr'
}

function normalizeLocale(lng: string | null | undefined): Locale {
  const lower = (lng ?? '').toLowerCase()
  if (lower.startsWith('en')) return 'en'
  if (lower.startsWith('ar')) return 'ar'
  return DEFAULT_LOCALE
}

/** Keep `<html lang>` and `<html dir>` in sync with the active locale. */
export function applyDocumentLocale(locale: string) {
  if (typeof document === 'undefined') return
  document.documentElement.lang = locale
  document.documentElement.dir = localeDirection(locale)
}

const storedLocale = localStorage.getItem('i18nextLng')
const browserLocale = storedLocale ?? navigator.language ?? DEFAULT_LOCALE
const initialLocale: Locale = normalizeLocale(browserLocale)

applyDocumentLocale(initialLocale)

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      ar: { translation: ar },
      en: { translation: en },
      zh: { translation: zh },
    },
    fallbackLng: DEFAULT_LOCALE,
    supportedLngs: [...SUPPORTED_LOCALES],
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'i18nextLng',
      convertDetectedLanguage: (lng) => normalizeLocale(lng),
    },
    interpolation: {
      escapeValue: false,
    },
  })

i18n.on('languageChanged', (lng) => {
  applyDocumentLocale(normalizeLocale(lng))
})

export const { t } = i18n

export default i18n