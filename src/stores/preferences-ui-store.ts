import { create } from 'zustand'

interface PreferencesUiState {
  /** Incremented by `Alt + P`; the mounted drawer opens when it changes. */
  openRequest: number
  requestOpen: () => void
}

/**
 * Bridge between the `Alt + P` shortcut and the preferences drawer, which keeps
 * its own open state (it is rendered from two places). Using a counter instead
 * of a shared boolean keeps every test-created drawer independent.
 */
export const usePreferencesUiStore = create<PreferencesUiState>()((set) => ({
  openRequest: 0,
  requestOpen: () => set((state) => ({ openRequest: state.openRequest + 1 })),
}))
