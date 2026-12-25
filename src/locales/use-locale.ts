import { useTranslation } from 'react-i18next'
import { applyDocumentLocale, DEFAULT_LOCALE, type Locale } from './i18n'

export const LANGUAGE_MAP: Record<Locale, { label: string }> = {
  zh: { label: '中文' },
  en: { label: 'English' },
  ar: { label: 'العربية' },
}

export default function useLocale() {
  const { t, i18n } = useTranslation()

  const locale = (i18n.resolvedLanguage ?? DEFAULT_LOCALE) as Locale

  const setLocale = (locale: Locale) => {
    i18n.changeLanguage(locale)
    applyDocumentLocale(locale)
  }

  const resetLocale = () => {
    localStorage.removeItem('i18nextLng')
    setLocale(DEFAULT_LOCALE)
  }

  return {
    t,
    locale,
    defaultLocale: DEFAULT_LOCALE,
    language: LANGUAGE_MAP[locale],
    setLocale,
    resetLocale,
  }
}