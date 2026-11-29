import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const THEME_PREFERENCE_STORAGE_KEY = 'theme-preference-storage'

export type ThemePreferences = {
  /** Render the sidebar with dark colors while the app theme is light. */
  semiDarkSidebar: boolean
  /**
   * Render the two-column submenu with dark colors while the app theme is
   * light. Mirrors vben's `theme.semiDarkSidebarSub`.
   */
  semiDarkSidebarSub: boolean
  /** Render the page header with dark colors while the app theme is light. */
  semiDarkHeader: boolean
}

// Defaults mirror vben's `theme.semiDarkSidebar` / `theme.semiDarkSidebarSub` /
// `theme.semiDarkHeader`.
export const DEFAULT_THEME_PREFERENCES: ThemePreferences = {
  semiDarkSidebar: false,
  semiDarkSidebarSub: false,
  semiDarkHeader: false,
}

interface ThemePreferenceState extends ThemePreferences {
  setSemiDarkSidebar: (semiDarkSidebar: boolean) => void
  setSemiDarkSidebarSub: (semiDarkSidebarSub: boolean) => void
  setSemiDarkHeader: (semiDarkHeader: boolean) => void
  reset: () => void
}

export const useThemePreferenceStore = create<ThemePreferenceState>()(
  persist(
    (set) => ({
      ...DEFAULT_THEME_PREFERENCES,
      // vben resets the sub-menu switch when the sidebar switch is turned off.
      setSemiDarkSidebar: (semiDarkSidebar) =>
        set(
          semiDarkSidebar
            ? { semiDarkSidebar }
            : { semiDarkSidebar, semiDarkSidebarSub: false }
        ),
      setSemiDarkSidebarSub: (semiDarkSidebarSub) =>
        set({ semiDarkSidebarSub }),
      setSemiDarkHeader: (semiDarkHeader) => set({ semiDarkHeader }),
      reset: () => set({ ...DEFAULT_THEME_PREFERENCES }),
    }),
    { name: THEME_PREFERENCE_STORAGE_KEY }
  )
)
