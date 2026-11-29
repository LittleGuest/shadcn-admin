import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const WATERMARK_STORAGE_KEY = 'watermark-storage'

interface WatermarkState {
  enabled: boolean
  content: string
  setEnabled: (enabled: boolean) => void
  setContent: (content: string) => void
  reset: () => void
}

export const useWatermarkStore = create<WatermarkState>()(
  persist(
    (set) => ({
      enabled: false,
      content: '',
      setEnabled: (enabled) => set({ enabled }),
      setContent: (content) => set({ content }),
      reset: () => set({ enabled: false, content: '' }),
    }),
    { name: WATERMARK_STORAGE_KEY }
  )
)
