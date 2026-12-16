import { useMemo, useState } from 'react'
import { useLocation } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useTabbarPreferenceStore } from '@/stores/tabbar-preference-store'
import { useTabbarStore } from '@/stores/tabbar-store'
import { cn } from '@/lib/utils'

export function IframePage() {
  return null
}

export function IframeRouterView() {
  const { pathname } = useLocation()
  const { t } = useTranslation()
  const tabbarEnabled = useTabbarPreferenceStore((state) => state.enabled)
  const tabs = useTabbarStore((state) => state.tabs)
  const iframeTabs = useMemo(() => {
    const withFrame = tabs.filter((tab) => Boolean(tab.iframeSrc))
    return tabbarEnabled
      ? withFrame
      : withFrame.filter((tab) => tab.path === pathname)
  }, [tabs, tabbarEnabled, pathname])
  const [loaded, setLoaded] = useState<Record<string, boolean>>({})

  if (iframeTabs.length === 0) return null

  const activeTab = iframeTabs.find((tab) => tab.path === pathname)
  const active = activeTab !== undefined

  return (
    <div
      data-slot='iframe-view'
      data-state={active ? 'active' : 'inactive'}
      aria-hidden={!active}
      className={cn(
        'relative min-h-0 flex-1 overflow-hidden bg-background',
        !active && 'hidden'
      )}
    >
      {iframeTabs.map((tab) => {
        const isActive = tab.key === activeTab?.key
        const isLoaded = loaded[tab.key] === true

        return (
          <div
            key={tab.key}
            data-iframe-key={tab.key}
            className={cn('relative size-full', !isActive && 'hidden')}
          >
            {!isLoaded && (
              <div className='absolute inset-0 z-10 flex items-center justify-center bg-background'>
                <Loader2
                  role='status'
                  aria-label={t('common.iframe.loading')}
                  className='size-5 animate-spin text-muted-foreground'
                />
              </div>
            )}
            <iframe
              src={tab.iframeSrc}
              title={tab.titleKey ? t(tab.titleKey) : t('common.iframe.title')}
              className='size-full border-0'
              onLoad={() =>
                setLoaded((prev) =>
                  prev[tab.key] ? prev : { ...prev, [tab.key]: true }
                )
              }
            />
          </div>
        )
      })}
    </div>
  )
}
