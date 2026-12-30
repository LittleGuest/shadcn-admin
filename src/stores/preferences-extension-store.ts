import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const PREFERENCES_EXTENSION_STORAGE_KEY = 'preferences-extension-storage'

export type TenantMode = 'multi' | 'single'

export type PreferencesExtension = {
  enableFormFullscreen: boolean
  tenantMode: TenantMode
  defaultTableSize: number
  reportTitle: string
}

export const DEFAULT_PREFERENCES_EXTENSION: PreferencesExtension = {
  enableFormFullscreen: true,
  tenantMode: 'single',
  defaultTableSize: 20,
  reportTitle: '',
}

interface PreferencesExtensionState extends PreferencesExtension {
  setEnableFormFullscreen: (enableFormFullscreen: boolean) => void
  setTenantMode: (tenantMode: TenantMode) => void
  setDefaultTableSize: (defaultTableSize: number) => void
  setReportTitle: (reportTitle: string) => void
  reset: () => void
}

export const usePreferencesExtensionStore = create<PreferencesExtensionState>()(
  persist(
    (set) => ({
      ...DEFAULT_PREFERENCES_EXTENSION,
      setEnableFormFullscreen: (enableFormFullscreen) =>
        set({ enableFormFullscreen }),
      setTenantMode: (tenantMode) => set({ tenantMode }),
      setDefaultTableSize: (defaultTableSize) =>
        set({
          defaultTableSize: Math.min(
            200,
            Math.max(10, Math.round(defaultTableSize))
          ),
        }),
      setReportTitle: (reportTitle) => set({ reportTitle }),
      reset: () => set({ ...DEFAULT_PREFERENCES_EXTENSION }),
    }),
    { name: PREFERENCES_EXTENSION_STORAGE_KEY }
  )
)
