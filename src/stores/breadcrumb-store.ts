import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const BREADCRUMB_STORAGE_KEY = 'breadcrumb-preference-storage'

export type BreadcrumbStyleType = 'normal' | 'background'

export type BreadcrumbPreferences = {
  enabled: boolean
  showIcon: boolean
  showHome: boolean
  hideOnlyOne: boolean
  styleType: BreadcrumbStyleType
}

export const DEFAULT_BREADCRUMB_PREFERENCES: BreadcrumbPreferences = {
  enabled: true,
  showIcon: true,
  showHome: false,
  hideOnlyOne: false,
  styleType: 'normal',
}

interface BreadcrumbState extends BreadcrumbPreferences {
  setEnabled: (enabled: boolean) => void
  setShowIcon: (showIcon: boolean) => void
  setShowHome: (showHome: boolean) => void
  setHideOnlyOne: (hideOnlyOne: boolean) => void
  setStyleType: (styleType: BreadcrumbStyleType) => void
  reset: () => void
}

export const useBreadcrumbStore = create<BreadcrumbState>()(
  persist(
    (set) => ({
      ...DEFAULT_BREADCRUMB_PREFERENCES,
      setEnabled: (enabled) => set({ enabled }),
      setShowIcon: (showIcon) => set({ showIcon }),
      setShowHome: (showHome) => set({ showHome }),
      setHideOnlyOne: (hideOnlyOne) => set({ hideOnlyOne }),
      setStyleType: (styleType) => set({ styleType }),
      reset: () => set({ ...DEFAULT_BREADCRUMB_PREFERENCES }),
    }),
    { name: BREADCRUMB_STORAGE_KEY }
  )
)
