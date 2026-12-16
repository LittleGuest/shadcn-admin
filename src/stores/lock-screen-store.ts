import { create } from 'zustand'

interface LockScreenState {
  locked: boolean
  password: string
  lock: (password: string) => void
  unlock: () => void
}

export const useLockScreenStore = create<LockScreenState>()((set) => ({
  locked: false,
  password: '',
  lock: (password) => set({ locked: true, password }),
  unlock: () => set({ locked: false, password: '' }),
}))
