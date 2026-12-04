import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const SHORTCUT_KEYS_STORAGE_KEY = 'shortcut-keys-preference-storage'

export type ShortcutKeysPreferences = {
  /** Master switch for every global shortcut. Matches vben `shortcutKeys.enable`. */
  enabled: boolean
  /** `Ctrl/Cmd + K` toggles the global search. Matches `shortcutKeys.globalSearch`. */
  globalSearch: boolean
  /** `Alt + Q` opens the sign-out dialog. Matches `shortcutKeys.globalLogout`. */
  globalLogout: boolean
  /** `Alt + L` opens the lock-screen dialog. Matches `shortcutKeys.globalLockScreen`. */
  globalLockScreen: boolean
  /** `Alt + P` opens the preferences drawer. Matches `shortcutKeys.globalPreferences`. */
  globalPreferences: boolean
  /** `Esc` closes the current modal/drawer. Matches `shortcutKeys.globalEscape`. */
  globalEscape: boolean
}

// Defaults mirror vben's `shortcutKeys` preferences.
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
