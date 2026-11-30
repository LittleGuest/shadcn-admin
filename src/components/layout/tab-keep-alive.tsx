import { Fragment, useEffect, useState } from 'react'
import { useLocation } from '@tanstack/react-router'
import { PageTransitionProvider } from '@/context/page-transition-provider'
import { TabPageSearchProvider } from '@/context/tab-page-context'
import { TAB_KEEP_ALIVE_PAGES } from '@/lib/tab-pages'
import { useTabbarStore } from '@/stores/tabbar-store'

/**
 * Tabbar keep-alive host, mirroring vben's `<KeepAlive>` around the router
 * view in `basic/layout.vue`:
 *
 * - every visited tab page stays mounted, hidden while inactive, so table
 *   filters, dialogs and scroll positions survive tab switches
 * - vben caches by component name, so all search variants of a route share
 *   one instance (the registry is keyed by pathname)
 * - "refresh" re-creates only the active page (vben re-renders the route view)
 * - pages outside the registry fall through to the router outlet
 */
export function TabKeepAliveView({ children }: { children?: React.ReactNode }) {
  const location = useLocation()
  const tabs = useTabbarStore((state) => state.tabs)
  const refreshToken = useTabbarStore((state) => state.refreshToken)

  const activePath = location.pathname
  const activeCached = TAB_KEEP_ALIVE_PAGES[activePath] != null

  // vben's keep-alive cache is memory-only: persisted tabs start uncached
  // after a reload and get a fresh instance when visited again.
  const [activatedPaths, setActivatedPaths] = useState(
    () => new Set<string>()
  )
  if (activeCached && !activatedPaths.has(activePath)) {
    const next = new Set(activatedPaths)
    next.add(activePath)
    setActivatedPaths(next)
  }

  // vben restores the scroll position per tab. Window-scrolled pages get the
  // same treatment; `fixed` pages keep their own scrollable content element.
  // The scroll of the previous tab is saved while the old content is still in
  // the DOM (render happens before commit).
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
    // The router scrolls the new page to top after committing the
    // navigation, so restore the tab's scroll position once that has settled.
    const raf = requestAnimationFrame(() => window.scrollTo({ top: saved }))
    return () => cancelAnimationFrame(raf)
  }, [href, scrollMap])

  // One instance per pathname among the open tabs that were activated. The
  // active page renders even before its tab exists in the store (`addTab`
  // runs in an effect after paint), so navigating never blanks the content.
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
      {/* Pages outside the registry render through the router as before. */}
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

  // Live search while active, frozen otherwise (the URL belongs to whichever
  // page is active). Syncing during render keeps the snapshot in lockstep
  // with the router without effects.
  const [snapshot, setSnapshot] = useState<Record<string, unknown> | undefined>(
    () => (active ? (location.search as Record<string, unknown>) : undefined)
  )
  if (active && location.search !== snapshot) {
    setSnapshot(location.search as Record<string, unknown>)
  }

  // Refresh re-creates only the active page; hidden pages keep their state.
  const [lastRefreshToken, setLastRefreshToken] = useState(refreshToken)
  const [remountKey, setRemountKey] = useState(0)
  if (refreshToken !== lastRefreshToken) {
    setLastRefreshToken(refreshToken)
    if (active) setRemountKey((key) => key + 1)
  }

  return (
    // `display: contents` keeps the page element a direct flex child of the
    // layout inset (same as before keep-alive); hidden pages leave the
    // layout untouched.
    <div
      data-slot='tab-keep-alive-page'
      data-tab-path={path}
      className={active ? 'contents' : 'hidden'}
    >
      {/* A stable pathname keeps the page transition from re-keying `Page`
          / `Main` when other tabs navigate. */}
      <PageTransitionProvider pathname={path}>
        <TabPageSearchProvider value={snapshot}>
          <Component key={remountKey} />
        </TabPageSearchProvider>
      </PageTransitionProvider>
    </div>
  )
}
