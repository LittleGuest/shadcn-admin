import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const APP_PREFERENCE_STORAGE_KEY = 'app-preference-storage'

/** Authentication page panel position. Matches vben `app.authPageLayout`. */
export type AuthPageLayout = 'panel-left' | 'panel-center' | 'panel-right'

export type AppPreferences = {
  /** Update the document title from the active route. Matches vben `app.dynamicTitle`. */
  dynamicTitle: boolean
  /** Periodically check for a new deployment. Matches vben `app.enableCheckUpdates`. */
  enableCheckUpdates: boolean
  /** Show the copy preferences button. Matches vben `app.enableCopyPreferences`. */
  enableCopyPreferences: boolean
  /**
   * Keep the preferences drawer tab bar pinned while scrolling.
   * Matches vben `app.enableStickyPreferencesNavigationBar`.
   */
  enableStickyPreferencesNavigationBar: boolean
  /** Login / register panel position. Matches vben `app.authPageLayout`. */
  authPageLayout: AuthPageLayout
}

// Defaults mirror vben's `app` preferences.
export const DEFAULT_APP_PREFERENCES: AppPreferences = {
  dynamicTitle: true,
  enableCheckUpdates: true,
  enableCopyPreferences: true,
  enableStickyPreferencesNavigationBar: true,
  authPageLayout: 'panel-right',
}

interface AppPreferenceState extends AppPreferences {
  setDynamicTitle: (dynamicTitle: boolean) => void
  setEnableCheckUpdates: (enableCheckUpdates: boolean) => void
  setEnableCopyPreferences: (enableCopyPreferences: boolean) => void
  setEnableStickyPreferencesNavigationBar: (
    enableStickyPreferencesNavigationBar: boolean
  ) => void
  setAuthPageLayout: (authPageLayout: AuthPageLayout) => void
  reset: () => void
}

export const useAppPreferenceStore = create<AppPreferenceState>()(
  persist(
    (set) => ({
      ...DEFAULT_APP_PREFERENCES,
      setDynamicTitle: (dynamicTitle) => set({ dynamicTitle }),
      setEnableCheckUpdates: (enableCheckUpdates) =>
        set({ enableCheckUpdates }),
      setEnableCopyPreferences: (enableCopyPreferences) =>
        set({ enableCopyPreferences }),
      setEnableStickyPreferencesNavigationBar: (
        enableStickyPreferencesNavigationBar
      ) => set({ enableStickyPreferencesNavigationBar }),
      setAuthPageLayout: (authPageLayout) => set({ authPageLayout }),
      reset: () => set({ ...DEFAULT_APP_PREFERENCES }),
    }),
    { name: APP_PREFERENCE_STORAGE_KEY }
  )
)
