import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const TRANSITION_STORAGE_KEY = 'transition-preference-storage'

export type TransitionName = 'fade' | 'fade-slide' | 'fade-up' | 'fade-down'

export type TransitionPreferences = {
  /** Animate the page content when the route changes. Matches vben `transition.enable`. */
  enabled: boolean
  /** Show the content loading spinner while navigating. Matches vben `transition.loading`. */
  loading: boolean
  /** Show the top progress bar while navigating. Matches vben `transition.progress`. */
  progress: boolean
  /** Page transition preset. Matches vben `transition.name`. */
  name: TransitionName
}

// Defaults mirror vben's `transition` preferences.
export const DEFAULT_TRANSITION_PREFERENCES: TransitionPreferences = {
  enabled: true,
  loading: true,
  progress: true,
  name: 'fade-slide',
}

interface TransitionState extends TransitionPreferences {
  setEnabled: (enabled: boolean) => void
  setLoading: (loading: boolean) => void
  setProgress: (progress: boolean) => void
  setName: (name: TransitionName) => void
  reset: () => void
}

export const useTransitionStore = create<TransitionState>()(
  persist(
    (set) => ({
      ...DEFAULT_TRANSITION_PREFERENCES,
      setEnabled: (enabled) => set({ enabled }),
      setLoading: (loading) => set({ loading }),
      setProgress: (progress) => set({ progress }),
      setName: (name) => set({ name }),
      reset: () => set({ ...DEFAULT_TRANSITION_PREFERENCES }),
    }),
    { name: TRANSITION_STORAGE_KEY }
  )
)
