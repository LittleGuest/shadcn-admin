import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const SHORTCUT_KEYS_STORAGE_KEY = 'shortcut-keys-preference-storage'

export type ShortcutKeysPreferences = {
  enabled: boolean
  globalSearch: boolean
  globalLogout: boolean
  globalLockScreen: boolean
  globalPreferences: boolean
  globalEscape: boolean
}

export const DEFAULT_SHORTCUT_KEYS_PREFERENCES: ShortcutKeysPreferences = {
  enabled: true,
  globalSearch: true,
  globalLogout: true,
  globalLockScreen: true,
  globalPreferences: true,
  globalEscape: false,
}

interface ShortcutKeysState extends ShortcutKeysPreferences {
  setEnabled: (enabled: boolean) => void
  setGlobalSearch: (globalSearch: boolean) => void
  setGlobalLogout: (globalLogout: boolean) => void
  setGlobalLockScreen: (globalLockScreen: boolean) => void
  setGlobalPreferences: (globalPreferences: boolean) => void
  setGlobalEscape: (globalEscape: boolean) => void
  reset: () => void
}

export const useShortcutKeysStore = create<ShortcutKeysState>()(
  persist(
    (set) => ({
      ...DEFAULT_SHORTCUT_KEYS_PREFERENCES,
      setEnabled: (enabled) => set({ enabled }),
      setGlobalSearch: (globalSearch) => set({ globalSearch }),
      setGlobalLogout: (globalLogout) => set({ globalLogout }),
      setGlobalLockScreen: (globalLockScreen) => set({ globalLockScreen }),
      setGlobalPreferences: (globalPreferences) => set({ globalPreferences }),
      setGlobalEscape: (globalEscape) => set({ globalEscape }),
      reset: () => set({ ...DEFAULT_SHORTCUT_KEYS_PREFERENCES }),
    }),
    { name: SHORTCUT_KEYS_STORAGE_KEY }
  )
)
