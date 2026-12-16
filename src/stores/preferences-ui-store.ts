import { create } from 'zustand'

interface PreferencesUiState {
  openRequest: number
  requestOpen: () => void
}

export const usePreferencesUiStore = create<PreferencesUiState>()((set) => ({
  openRequest: 0,
  requestOpen: () => set((state) => ({ openRequest: state.openRequest + 1 })),
}))
