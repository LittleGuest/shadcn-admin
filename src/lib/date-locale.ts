import { ar, enUS, zhCN } from 'date-fns/locale'

/** date-fns locale for an i18next language id such as `zh`, `en` or `ar`. */
export function getDateFnsLocale(language: string | null | undefined) {
  const lang = (language ?? '').toLowerCase()
  if (lang.startsWith('zh')) return zhCN
  if (lang.startsWith('ar')) return ar
  return enUS
}