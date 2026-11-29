import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const COPYRIGHT_STORAGE_KEY = 'copyright-storage'

// Defaults follow vben's `copyright` preferences.
export const DEFAULT_COPYRIGHT = {
  enabled: true,
  companyName: 'Vben',
  companySiteLink: 'https://www.vben.pro',
  date: '2024',
  icp: '闽ICP备19024351号',
  icpLink: 'https://beian.miit.gov.cn/',
}

interface CopyrightState {
  enabled: boolean
  companyName: string
  companySiteLink: string
  date: string
  icp: string
  icpLink: string
  setEnabled: (enabled: boolean) => void
  setCompanyName: (companyName: string) => void
  setCompanySiteLink: (companySiteLink: string) => void
  setDate: (date: string) => void
  setIcp: (icp: string) => void
  setIcpLink: (icpLink: string) => void
  reset: () => void
}

export const useCopyrightStore = create<CopyrightState>()(
  persist(
    (set) => ({
      ...DEFAULT_COPYRIGHT,
      setEnabled: (enabled) => set({ enabled }),
      setCompanyName: (companyName) => set({ companyName }),
      setCompanySiteLink: (companySiteLink) => set({ companySiteLink }),
      setDate: (date) => set({ date }),
      setIcp: (icp) => set({ icp }),
      setIcpLink: (icpLink) => set({ icpLink }),
      reset: () => set({ ...DEFAULT_COPYRIGHT }),
    }),
    { name: COPYRIGHT_STORAGE_KEY }
  )
)
