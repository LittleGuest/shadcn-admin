import { Fragment, useEffect, useState } from 'react'
import { useLocation } from '@tanstack/react-router'
import { PageTransitionProvider } from '@/context/page-transition-provider'
import { TabPageSearchProvider } from '@/context/tab-page-context'
import { TAB_KEEP_ALIVE_PAGES } from '@/lib/tab-pages'
import { useTabbarStore } from '@/stores/tabbar-store'

export function TabKeepAliveView({ children }: { children?: React.ReactNode }) {
  const location = useLocation()
  const tabs = useTabbarStore((state) => state.tabs)
  const refreshToken = useTabbarStore((state) => state.refreshToken)

  const activePath = location.pathname
  const activeCached = TAB_KEEP_ALIVE_PAGES[activePath] != null

  const [activatedPaths, setActivatedPaths] = useState(
    () => new Set<string>()
  )
  if (activeCached && !activatedPaths.has(activePath)) {
    const next = new Set(activatedPaths)
    next.add(activePath)
    setActivatedPaths(next)
  }

  const [lastHref, setLastHref] = useState<string | null>(null)
  const [scrollMap, setScrollMap] = useState(() => new Map<string, number>())
  if (lastHref !== location.href) {
    if (lastHref !== null) {
      const next = new Map(scrollMap)
      next.set(lastHref, window.scrollY)
      setScrollMap(next)
    }
    setLastHref(location.href)
  }
  const href = location.href
  useEffect(() => {
    const saved = scrollMap.get(href)
    if (saved === undefined) return
    const raf = requestAnimationFrame(() => window.scrollTo({ top: saved }))
    return () => cancelAnimationFrame(raf)
  }, [href, scrollMap])

  const cachedPaths: string[] = []
  for (const tab of tabs) {
    if (!activatedPaths.has(tab.path)) continue
    if (TAB_KEEP_ALIVE_PAGES[tab.path] == null) continue
    if (!cachedPaths.includes(tab.path)) cachedPaths.push(tab.path)
  }
  if (activeCached && !cachedPaths.includes(activePath)) {
    cachedPaths.push(activePath)
  }

  return (
    <>
      {cachedPaths.map((path) => (
        <TabKeepAlivePage
          key={path}
          path={path}
          active={path === activePath}
          refreshToken={refreshToken}
        />
      ))}
      {!activeCached && (
        <TabPageSearchProvider
          value={location.search as Record<string, unknown>}
        >
          <Fragment key={refreshToken}>{children}</Fragment>
        </TabPageSearchProvider>
      )}
    </>
  )
}

type TabKeepAlivePageProps = {
  path: string
  active: boolean
  refreshToken: number
}

function TabKeepAlivePage({
  path,
  active,
  refreshToken,
}: TabKeepAlivePageProps) {
  const Component = TAB_KEEP_ALIVE_PAGES[path]
  const location = useLocation()

  const [snapshot, setSnapshot] = useState<Record<string, unknown> | undefined>(
    () => (active ? (location.search as Record<string, unknown>) : undefined)
  )
  if (active && location.search !== snapshot) {
    setSnapshot(location.search as Record<string, unknown>)
  }

  const [lastRefreshToken, setLastRefreshToken] = useState(refreshToken)
  const [remountKey, setRemountKey] = useState(0)
  if (refreshToken !== lastRefreshToken) {
    setLastRefreshToken(refreshToken)
    if (active) setRemountKey((key) => key + 1)
  }

  return (
    <div
      data-slot='tab-keep-alive-page'
      data-tab-path={path}
      className={active ? 'contents' : 'hidden'}
    >
      <PageTransitionProvider pathname={path}>
        <TabPageSearchProvider value={snapshot}>
          <Component key={remountKey} />
        </TabPageSearchProvider>
      </PageTransitionProvider>
    </div>
  )
}
