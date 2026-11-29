import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const TIMEZONE_STORAGE_KEY = 'timezone-storage'

// Default options mirror vben's `DEFAULT_TIME_ZONE_OPTIONS`.
export const TIMEZONE_OPTIONS = [
  { value: 'America/New_York', label: 'America/New_York(GMT-5)' },
  { value: 'Europe/London', label: 'Europe/London(GMT0)' },
  { value: 'Asia/Shanghai', label: 'Asia/Shanghai(GMT+8)' },
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo(GMT+9)' },
  { value: 'Asia/Seoul', label: 'Asia/Seoul(GMT+9)' },
]

export const DEFAULT_TIMEZONE = 'Asia/Shanghai'

/** Resolve the system timezone, mirroring vben's `getSystemTimezone`. */
export function getSystemTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || DEFAULT_TIMEZONE
  } catch {
    return DEFAULT_TIMEZONE
  }
}

interface TimezoneState {
  timezone: string
  setTimezone: (timezone: string) => void
  reset: () => void
}

export const useTimezoneStore = create<TimezoneState>()(
  persist(
    (set) => ({
      timezone: getSystemTimezone(),
      setTimezone: (timezone) => set({ timezone }),
      reset: () => set({ timezone: getSystemTimezone() }),
    }),
    { name: TIMEZONE_STORAGE_KEY }
  )
)
