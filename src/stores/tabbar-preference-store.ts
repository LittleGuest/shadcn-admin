import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const TABBAR_PREFERENCE_STORAGE_KEY = 'tabbar-preference-storage'

export type TabbarStyleType = 'brisk' | 'card' | 'chrome' | 'plain'

export type TabbarPreferences = {
  enabled: boolean
  persist: boolean
  visitHistory: boolean
  maxCount: number
  showIcon: boolean
  showMore: boolean
  showMaximize: boolean
  showRefresh: boolean
  wheelable: boolean
  draggable: boolean
  middleClickToClose: boolean
  styleType: TabbarStyleType
}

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
