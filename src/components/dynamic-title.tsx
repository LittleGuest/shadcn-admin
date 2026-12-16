import { useEffect } from 'react'
import { useLocation } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useAppPreferenceStore } from '@/stores/app-preference-store'
import { getFallbackTabTitle, getTabTitleKey } from '@/lib/tab-title'

export const APP_NAME = 'Shadcn Admin'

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
