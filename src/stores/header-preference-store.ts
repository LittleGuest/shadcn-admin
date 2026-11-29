import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const HEADER_PREFERENCE_STORAGE_KEY = 'header-preference-storage'

export type HeaderMode = 'auto' | 'auto-scroll' | 'fixed' | 'static'

/** Horizontal menu alignment inside the header. Matches vben `header.menuAlign`. */
export type HeaderMenuAlign = 'center' | 'end' | 'start'

export type HeaderPreferences = {
  /** Render the page header. Matches vben `header.enable`. */
  enabled: boolean
  /** Scroll behaviour of the header. Matches vben `header.mode`. */
  mode: HeaderMode
  /** Alignment of the horizontal header menu. Matches vben `header.menuAlign`. */
  menuAlign: HeaderMenuAlign
}

// Defaults mirror vben's `header` preferences.
export const DEFAULT_HEADER_PREFERENCES: HeaderPreferences = {
  enabled: true,
  mode: 'fixed',
  menuAlign: 'start',
}

interface HeaderPreferenceState extends HeaderPreferences {
  /**
   * Runtime visibility used by the `auto` / `auto-scroll` modes.
   * Not persisted, since it only describes the current scroll position.
   */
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
