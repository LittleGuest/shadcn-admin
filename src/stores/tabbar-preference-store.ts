import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const TABBAR_PREFERENCE_STORAGE_KEY = 'tabbar-preference-storage'

/** Visual style of the tabs. Matches vben `tabbar.styleType`. */
export type TabbarStyleType = 'brisk' | 'card' | 'chrome' | 'plain'

export type TabbarPreferences = {
  /** Show the tab bar below the header. Matches vben `tabbar.enable`. */
  enabled: boolean
  /** Keep opened tabs after a page refresh. Matches vben `tabbar.persist`. */
  persist: boolean
  /** Navigate back to the previously visited tab when closing the active one. */
  visitHistory: boolean
  /** Maximum number of open tabs, `0` means unlimited. */
  maxCount: number
  /** Render the route icon in front of each tab title. */
  showIcon: boolean
  /** Show the "more actions" dropdown. */
  showMore: boolean
  /** Show the content maximize toggle. */
  showMaximize: boolean
  /** Show the refresh button. */
  showRefresh: boolean
  /** Allow scrolling the tab list with the mouse wheel. */
  wheelable: boolean
  /** Allow reordering tabs by dragging. */
  draggable: boolean
  /** Close a tab by middle-clicking it. */
  middleClickToClose: boolean
  /** Visual style of the tabs. Matches vben `tabbar.styleType`. */
  styleType: TabbarStyleType
}

// Defaults mirror vben's `tabbar` preferences.
export const DEFAULT_TABBAR_PREFERENCES: TabbarPreferences = {
  enabled: true,
  persist: true,
  visitHistory: true,
  maxCount: 0,
  showIcon: true,
  showMore: true,
  showMaximize: true,
  showRefresh: true,
  wheelable: true,
  draggable: true,
  middleClickToClose: false,
  styleType: 'chrome',
}

interface TabbarPreferenceState extends TabbarPreferences {
  setEnabled: (enabled: boolean) => void
  setPersist: (persist: boolean) => void
  setVisitHistory: (visitHistory: boolean) => void
  setMaxCount: (maxCount: number) => void
  setShowIcon: (showIcon: boolean) => void
  setShowMore: (showMore: boolean) => void
  setShowMaximize: (showMaximize: boolean) => void
  setShowRefresh: (showRefresh: boolean) => void
  setWheelable: (wheelable: boolean) => void
  setDraggable: (draggable: boolean) => void
  setMiddleClickToClose: (middleClickToClose: boolean) => void
  setStyleType: (styleType: TabbarStyleType) => void
  reset: () => void
}

export const useTabbarPreferenceStore = create<TabbarPreferenceState>()(
  persist(
    (set) => ({
      ...DEFAULT_TABBAR_PREFERENCES,
      setEnabled: (enabled) => set({ enabled }),
      setPersist: (persist) => set({ persist }),
      setVisitHistory: (visitHistory) => set({ visitHistory }),
      setMaxCount: (maxCount) => set({ maxCount }),
      setShowIcon: (showIcon) => set({ showIcon }),
      setShowMore: (showMore) => set({ showMore }),
      setShowMaximize: (showMaximize) => set({ showMaximize }),
      setShowRefresh: (showRefresh) => set({ showRefresh }),
      setWheelable: (wheelable) => set({ wheelable }),
      setDraggable: (draggable) => set({ draggable }),
      setMiddleClickToClose: (middleClickToClose) =>
        set({ middleClickToClose }),
      setStyleType: (styleType) => set({ styleType }),
      reset: () => set({ ...DEFAULT_TABBAR_PREFERENCES }),
    }),
    { name: TABBAR_PREFERENCE_STORAGE_KEY }
  )
)
