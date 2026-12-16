import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const HEADER_PREFERENCE_STORAGE_KEY = 'header-preference-storage'

export type HeaderMode = 'auto' | 'auto-scroll' | 'fixed' | 'static'

export type HeaderMenuAlign = 'center' | 'end' | 'start'

export type HeaderPreferences = {
  enabled: boolean
  mode: HeaderMode
  menuAlign: HeaderMenuAlign
}

export const DEFAULT_HEADER_PREFERENCES: HeaderPreferences = {
  enabled: true,
  mode: 'fixed',
  menuAlign: 'start',
}

interface HeaderPreferenceState extends HeaderPreferences {
  hidden: boolean
  setEnabled: (enabled: boolean) => void
  setMode: (mode: HeaderMode) => void
  setMenuAlign: (menuAlign: HeaderMenuAlign) => void
  setHidden: (hidden: boolean) => void
  reset: () => void
}

export const useHeaderPreferenceStore = create<HeaderPreferenceState>()(
  persist(
    (set) => ({
      ...DEFAULT_HEADER_PREFERENCES,
      hidden: false,
      setEnabled: (enabled) => set({ enabled }),
      setMode: (mode) => set({ mode, hidden: false }),
      setMenuAlign: (menuAlign) => set({ menuAlign }),
      setHidden: (hidden) =>
        set((state) => (state.hidden === hidden ? state : { hidden })),
      reset: () => set({ ...DEFAULT_HEADER_PREFERENCES, hidden: false }),
    }),
    {
      name: HEADER_PREFERENCE_STORAGE_KEY,
      partialize: ({ enabled, mode, menuAlign }) => ({
        enabled,
        mode,
        menuAlign,
      }),
    }
  )
)
