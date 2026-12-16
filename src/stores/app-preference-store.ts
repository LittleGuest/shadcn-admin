import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { type AccessMode } from '@/lib/access'

const APP_PREFERENCE_STORAGE_KEY = 'app-preference-storage'

export type AuthPageLayout = 'panel-left' | 'panel-center' | 'panel-right'

export type LoginExpiredMode = 'modal' | 'page'

export type AppPreferences = {
  dynamicTitle: boolean
  enableCheckUpdates: boolean
  enableCopyPreferences: boolean
  enablePreferences: boolean
  enableRefreshToken: boolean
  zIndex: number
  enableStickyPreferencesNavigationBar: boolean
  authPageLayout: AuthPageLayout
  loginExpiredMode: LoginExpiredMode
  accessMode: AccessMode
}

export const DEFAULT_APP_PREFERENCES: AppPreferences = {
  dynamicTitle: true,
  enableCheckUpdates: true,
  enableCopyPreferences: true,
  enablePreferences: true,
  enableRefreshToken: false,
  zIndex: 200,
  enableStickyPreferencesNavigationBar: true,
  authPageLayout: 'panel-right',
  loginExpiredMode: 'page',
  accessMode: 'backend',
}

interface AppPreferenceState extends AppPreferences {
  setDynamicTitle: (dynamicTitle: boolean) => void
  setEnableCheckUpdates: (enableCheckUpdates: boolean) => void
  setEnableCopyPreferences: (enableCopyPreferences: boolean) => void
  setEnablePreferences: (enablePreferences: boolean) => void
  setEnableRefreshToken: (enableRefreshToken: boolean) => void
  setZIndex: (zIndex: number) => void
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
      setEnablePreferences: (enablePreferences) => set({ enablePreferences }),
      setEnableRefreshToken: (enableRefreshToken) =>
        set({ enableRefreshToken }),
      setZIndex: (zIndex) =>
        set({ zIndex: Math.min(3000, Math.max(0, Math.round(zIndex))) }),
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
