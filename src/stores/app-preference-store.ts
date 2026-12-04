import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { type AccessMode } from '@/lib/access'

const APP_PREFERENCE_STORAGE_KEY = 'app-preference-storage'

/** Authentication page panel position. Matches vben `app.authPageLayout`. */
export type AuthPageLayout = 'panel-left' | 'panel-center' | 'panel-right'

/**
 * What happens when the session expires: vben's `app.loginExpiredMode`.
 * `page` swaps the app for the expired page, `modal` keeps the current page and
 * asks for the password again in a dialog.
 */
export type LoginExpiredMode = 'modal' | 'page'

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
  /** Session expiry handling. Matches vben `app.loginExpiredMode`. */
  loginExpiredMode: LoginExpiredMode
  /** How routes and menus are authorized. Matches vben `app.accessMode`. */
  accessMode: AccessMode
}

// Defaults mirror vben's `app` preferences.
export const DEFAULT_APP_PREFERENCES: AppPreferences = {
  dynamicTitle: true,
  enableCheckUpdates: true,
  enableCopyPreferences: true,
  enableStickyPreferencesNavigationBar: true,
  authPageLayout: 'panel-right',
  loginExpiredMode: 'page',
  accessMode: 'frontend',
}

interface AppPreferenceState extends AppPreferences {
  setDynamicTitle: (dynamicTitle: boolean) => void
  setEnableCheckUpdates: (enableCheckUpdates: boolean) => void
  setEnableCopyPreferences: (enableCopyPreferences: boolean) => void
  setEnableStickyPreferencesNavigationBar: (
    enableStickyPreferencesNavigationBar: boolean
  ) => void
  setAuthPageLayout: (authPageLayout: AuthPageLayout) => void
  setLoginExpiredMode: (loginExpiredMode: LoginExpiredMode) => void
  setAccessMode: (accessMode: AccessMode) => void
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
      setLoginExpiredMode: (loginExpiredMode) => set({ loginExpiredMode }),
      setAccessMode: (accessMode) => set({ accessMode }),
      reset: () => set({ ...DEFAULT_APP_PREFERENCES }),
    }),
    { name: APP_PREFERENCE_STORAGE_KEY }
  )
)
