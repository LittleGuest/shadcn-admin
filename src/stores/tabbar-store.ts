import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { collectAffixTabs } from '@/lib/nav-meta'
import { useTabbarPreferenceStore } from './tabbar-preference-store'

export type TabItem = {
  key: string
  path: string
  titleKey?: string
  affix?: boolean
  iframeSrc?: string
  routeKey?: string
  maxNumOfOpenTab?: number
}

export const HOME_TAB: TabItem = {
  key: '/',
  path: '/',
  titleKey: 'nav.items.dashboard',
  affix: true,
}

export const ANALYTICS_TAB: TabItem = {
  key: '/analytics',
  path: '/analytics',
  titleKey: 'nav.items.analytics',
  affix: true,
}

function getAffixTabs(): TabItem[] {
  const byKey = new Map<string, TabItem>()
  byKey.set(HOME_TAB.key, HOME_TAB)
  for (const tab of collectAffixTabs()) byKey.set(tab.key, tab)
  return [...byKey.values()]
}

const TABBAR_STORAGE_KEY = 'tabbar-storage'

const MAX_VISIT_HISTORY = 50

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
  visitHistory: string[]
  contentMaximized: boolean
  refreshToken: number
  addTab: (tab: TabItem) => void
  initAffixTabs: () => void
  closeTab: (key: string) => string | undefined
  closeOthers: (key: string) => void
  closeLeft: (key: string) => void
  closeRight: (key: string) => void
  closeAll: () => string
  togglePin: (key: string) => void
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
            const sameRouteCount = tab.routeKey
              ? tabs.filter((item) => item.routeKey === tab.routeKey).length
              : 0

            if (
              maxNumOfOpenTab > 0 &&
              tab.routeKey &&
              sameRouteCount >= maxNumOfOpenTab
            ) {
              // 与 vben 一致：关闭第一个同路由页签
              const first = tabs.findIndex(
                (item) => item.routeKey === tab.routeKey
              )
              if (first !== -1) tabs.splice(first, 1)
            } else {
              const maxCount = useTabbarPreferenceStore.getState().maxCount
              if (maxCount > 0 && tabs.length >= maxCount) {
                const removable = tabs.findIndex((item) => !item.affix)
                if (removable !== -1) tabs.splice(removable, 1)
              }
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
