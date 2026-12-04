import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { collectAffixTabs } from '@/lib/nav-meta'
import { useTabbarPreferenceStore } from './tabbar-preference-store'

export type TabItem = {
  /** Unique identity of the tab: the full path including the search string. */
  key: string
  /** Pathname used for navigation and title lookup. */
  path: string
  /** i18n key resolved from the sidebar navigation tree. */
  titleKey?: string
  /** Pinned (affix) tabs cannot be closed. */
  affix?: boolean
  /** vben's `meta.iframeSrc`: the tab renders an embedded page. */
  iframeSrc?: string
  /** Matched menu url, used to group tabs of the same route. */
  routeKey?: string
  /** vben's `meta.maxNumOfOpenTab`: how many tabs of this route may stay open. */
  maxNumOfOpenTab?: number
}

export const HOME_TAB: TabItem = {
  key: '/',
  path: '/',
  titleKey: 'nav.items.dashboard',
  affix: true,
}

/** Pinned by default, mirroring vben's Analytics route `meta.affixTab: true`. */
export const ANALYTICS_TAB: TabItem = {
  key: '/analytics',
  path: '/analytics',
  titleKey: 'nav.items.analytics',
  affix: true,
}

/**
 * Tabs that are always present in the tabbar: the home tab plus every menu entry
 * marked with `meta.affixTab` (the navigation tree is the single source of
 * truth, like vben's affix routes).
 */
function getAffixTabs(): TabItem[] {
  const byKey = new Map<string, TabItem>()
  byKey.set(HOME_TAB.key, HOME_TAB)
  for (const tab of collectAffixTabs()) byKey.set(tab.key, tab)
  return [...byKey.values()]
}

const TABBAR_STORAGE_KEY = 'tabbar-storage'

/** Matches vben's `MAX_VISIT_HISTORY`. */
const MAX_VISIT_HISTORY = 50

/**
 * Push a tab key onto the visit history stack.
 * Mirrors vben's `Stack` behavior: dedupe (move to the end) and cap the size.
 */
function pushVisitHistory(history: string[], key: string) {
  const next = history.filter((item) => item !== key)
  next.push(key)
  return next.length > MAX_VISIT_HISTORY
    ? next.slice(next.length - MAX_VISIT_HISTORY)
    : next
}

function isVisitHistoryEnabled() {
  return useTabbarPreferenceStore.getState().visitHistory !== false
}

interface TabbarState {
  tabs: TabItem[]
  /** Previously visited tab keys, most recent last. */
  visitHistory: string[]
  contentMaximized: boolean
  refreshToken: number
  addTab: (tab: TabItem) => void
  /** Add the default affix tabs that are missing, without duplicating them. */
  initAffixTabs: () => void
  /** Returns the tab that should be activated after closing, if any. */
  closeTab: (key: string) => string | undefined
  closeOthers: (key: string) => void
  closeLeft: (key: string) => void
  closeRight: (key: string) => void
  /** Returns the tab to activate after closing everything. */
  closeAll: () => string
  togglePin: (key: string) => void
  /** Move the dragged tab to the position of the tab it is dropped on. */
  sortTabs: (fromKey: string, toKey: string) => void
  refresh: () => void
  setContentMaximized: (contentMaximized: boolean) => void
}

export const useTabbarStore = create<TabbarState>()(
  persist(
    (set, get) => ({
      tabs: [HOME_TAB],
      visitHistory: [],
      contentMaximized: false,
      refreshToken: 0,
      addTab: (tab) =>
        set((state) => {
          const index = state.tabs.findIndex((item) => item.key === tab.key)
          let tabs: TabItem[]

          if (index === -1) {
            tabs = [...state.tabs]
            const maxNumOfOpenTab = tab.maxNumOfOpenTab ?? -1
            // vben limits dynamic routes (same route name, different params):
            // opening one more closes the oldest tab of that route.
            if (maxNumOfOpenTab > 0 && tab.routeKey) {
              const sameRoute = tabs.filter(
                (item) => item.routeKey === tab.routeKey
              )
              if (sameRoute.length >= maxNumOfOpenTab) {
                const victim = sameRoute.find((item) => !item.affix)
                if (victim) {
                  tabs = tabs.filter((item) => item.key !== victim.key)
                }
              }
            }
            const maxCount = useTabbarPreferenceStore.getState().maxCount
            if (maxCount > 0 && tabs.length >= maxCount) {
              const removable = tabs.findIndex((item) => !item.affix)
              if (removable !== -1) tabs.splice(removable, 1)
            }
            tabs.push(tab)
          } else {
            tabs = [...state.tabs]
            tabs[index] = {
              ...tabs[index],
              titleKey: tab.titleKey ?? tabs[index].titleKey,
              iframeSrc: tab.iframeSrc ?? tabs[index].iframeSrc,
            }
          }

          const existingKeys = new Set(tabs.map((item) => item.key))

          return {
            tabs,
            visitHistory: isVisitHistoryEnabled()
              ? pushVisitHistory(
                  (state.visitHistory ?? []).filter((key) =>
                    existingKeys.has(key)
                  ),
                  tab.key
                )
              : (state.visitHistory ?? []),
          }
        }),
      initAffixTabs: () =>
        set((state) => {
          const missing = getAffixTabs().filter(
            (affixTab) => !state.tabs.some((tab) => tab.key === affixTab.key)
          )
          if (missing.length === 0) return state

          // Insert missing affix tabs after the last pinned tab, keeping the
          // position and pinned state of tabs that already exist.
          const tabs = [...state.tabs]
          for (const affixTab of missing) {
            const lastAffixIndex = tabs.reduce(
              (last, tab, index) => (tab.affix ? index : last),
              -1
            )
            tabs.splice(lastAffixIndex + 1, 0, affixTab)
          }
          return { tabs }
        }),
      closeTab: (key) => {
        const { tabs, visitHistory } = get()
        const index = tabs.findIndex((item) => item.key === key)
        if (index === -1 || tabs[index].affix) return undefined

        const nextTabs = tabs.filter((item) => item.key !== key)
        const remainingKeys = new Set(nextTabs.map((item) => item.key))
        const history = (visitHistory ?? []).filter((item) => item !== key)

        // With visit history enabled, closing the active tab returns to the
        // previously visited tab instead of a neighbouring one.
        if (isVisitHistoryEnabled()) {
          const stack = [...history]
          let previous: string | undefined
          while (stack.length > 0) {
            const candidate = stack.pop()
            if (candidate && remainingKeys.has(candidate)) {
              previous = candidate
              break
            }
          }
          if (previous) {
            set({ tabs: nextTabs, visitHistory: stack })
            return previous
          }
        }

        set({ tabs: nextTabs, visitHistory: history })
        return (nextTabs[index] ?? nextTabs[index - 1])?.key
      },
      closeOthers: (key) =>
        set((state) => {
          const tabs = state.tabs.filter(
            (item) => item.affix || item.key === key
          )
          return {
            tabs,
            visitHistory: (state.visitHistory ?? []).filter((item) =>
              tabs.some((tab) => tab.key === item)
            ),
          }
        }),
      closeLeft: (key) =>
        set((state) => {
          const index = state.tabs.findIndex((item) => item.key === key)
          if (index === -1) return state
          const tabs = state.tabs.filter((item, i) => i >= index || item.affix)
          return {
            tabs,
            visitHistory: (state.visitHistory ?? []).filter((item) =>
              tabs.some((tab) => tab.key === item)
            ),
          }
        }),
      closeRight: (key) =>
        set((state) => {
          const index = state.tabs.findIndex((item) => item.key === key)
          if (index === -1) return state
          const tabs = state.tabs.filter((item, i) => i <= index || item.affix)
          return {
            tabs,
            visitHistory: (state.visitHistory ?? []).filter((item) =>
              tabs.some((tab) => tab.key === item)
            ),
          }
        }),
      closeAll: () => {
        const affixTabs = get().tabs.filter((item) => item.affix)
        const nextTabs = affixTabs.length > 0 ? affixTabs : [HOME_TAB]
        set({
          tabs: nextTabs,
          visitHistory: (get().visitHistory ?? []).filter((item) =>
            nextTabs.some((tab) => tab.key === item)
          ),
        })
        return nextTabs[0].key
      },
      togglePin: (key) =>
        set((state) => {
          const index = state.tabs.findIndex((item) => item.key === key)
          if (index === -1) return state

          const tabs = [...state.tabs]
          const [tab] = tabs.splice(index, 1)
          const pinned = !tab.affix

          // vben keeps the pinned tabs in a leading group: pinning appends the
          // tab after the last affix tab, unpinning moves it to the first
          // non-affix position.
          if (pinned) {
            const lastAffixIndex = tabs.reduce(
              (last, item, i) => (item.affix ? i : last),
              -1
            )
            tabs.splice(lastAffixIndex + 1, 0, { ...tab, affix: true })
          } else {
            const affixCount = tabs.filter((item) => item.affix).length
            tabs.splice(affixCount, 0, { ...tab, affix: false })
          }

          return { tabs }
        }),
      sortTabs: (fromKey, toKey) =>
        set((state) => {
          const from = state.tabs.findIndex((tab) => tab.key === fromKey)
          const to = state.tabs.findIndex((tab) => tab.key === toKey)
          if (from === -1 || to === -1 || from === to) return state

          const tabs = [...state.tabs]
          const [moved] = tabs.splice(from, 1)
          tabs.splice(to, 0, moved)
          return { tabs }
        }),
      refresh: () => set((state) => ({ refreshToken: state.refreshToken + 1 })),
      setContentMaximized: (contentMaximized) => set({ contentMaximized }),
    }),
    {
      name: TABBAR_STORAGE_KEY,
      partialize: (state) => ({
        tabs: state.tabs,
        visitHistory: state.visitHistory,
        contentMaximized: state.contentMaximized,
      }),
      merge: (persisted, current) => {
        const stored = persisted as Partial<TabbarState> | undefined
        // With `tabbar.persist` disabled, only the current route (added on
        // mount) and affix tabs survive a refresh, matching vben.
        const keepTabs = useTabbarPreferenceStore.getState().persist !== false
        const storedTabs =
          keepTabs && Array.isArray(stored?.tabs) ? stored.tabs : []
        const hasHome = storedTabs.some((tab) => tab.key === HOME_TAB.key)
        const tabs = hasHome ? storedTabs : [HOME_TAB, ...storedTabs]
        const tabKeys = new Set(tabs.map((tab) => tab.key))
        const visitHistory = (
          keepTabs && Array.isArray(stored?.visitHistory)
            ? stored.visitHistory
            : []
        ).filter((key) => tabKeys.has(key))

        return {
          ...current,
          ...stored,
          tabs,
          visitHistory,
        }
      },
    }
  )
)
