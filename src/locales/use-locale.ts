import { useTranslation } from 'react-i18next'
import { DEFAULT_LOCALE, type Locale } from './i18n'

export const LANGUAGE_MAP: Record<Locale, { label: string }> = {
  en: { label: 'English' },
  zh: { label: '中文' },
}

export default function useLocale() {
  const { t, i18n } = useTranslation()

  const locale = (i18n.resolvedLanguage ?? DEFAULT_LOCALE) as Locale

  const setLocale = (locale: Locale) => {
    i18n.changeLanguage(locale)
    document.documentElement.lang = locale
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
