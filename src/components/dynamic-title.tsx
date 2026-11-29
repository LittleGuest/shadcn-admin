import { useEffect } from 'react'
import { useLocation } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useAppPreferenceStore } from '@/stores/app-preference-store'
import { getFallbackTabTitle, getTabTitleKey } from '@/lib/tab-title'

/** Matches the static `<title>` in `index.html`, mirroring vben's `app.name`. */
export const APP_NAME = 'Shadcn Admin'

/**
 * Keep `document.title` in sync with the active route, matching vben's
 * `app.dynamicTitle` behaviour (`"<page title> - <app name>"`).
 */
export function DynamicTitle() {
  const pathname = useLocation({ select: (location) => location.pathname })
  const dynamicTitle = useAppPreferenceStore((state) => state.dynamicTitle)
  const { t } = useTranslation()

  useEffect(() => {
    if (!dynamicTitle) {
      document.title = APP_NAME
      return
    }

    const titleKey = getTabTitleKey(pathname)
    const pageTitle = titleKey ? t(titleKey) : getFallbackTabTitle(pathname)
    document.title = pageTitle ? `${pageTitle} - ${APP_NAME}` : APP_NAME
  }, [dynamicTitle, pathname, t])

  return null
}
