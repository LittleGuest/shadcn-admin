import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const THEME_PREFERENCE_STORAGE_KEY = 'theme-preference-storage'

export type ThemePreferences = {
  semiDarkSidebar: boolean
  semiDarkSidebarSub: boolean
  semiDarkHeader: boolean
}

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
