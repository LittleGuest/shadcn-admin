import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const WIDGET_PREFERENCE_STORAGE_KEY = 'widget-preference-storage'

export type WidgetKey =
  | 'globalSearch'
  | 'preferences'
  | 'themeToggle'
  | 'languageToggle'
  | 'timezone'
  | 'fullscreen'
  | 'refresh'
  | 'notification'
  | 'lockScreenBtn'
  | 'logoutBtn'

export type WidgetPosition =
  | 'auto'
  | 'fixed'
  | 'header'
  | 'none'
  | 'user-dropdown'

export type WidgetPreferences = {
  order: WidgetKey[]
  position: Record<WidgetKey, WidgetPosition>
  visibility: Record<WidgetKey, boolean>
}

const DEFAULT_WIDGET_ORDER: WidgetKey[] = [
  'globalSearch',
  'preferences',
  'themeToggle',
  'languageToggle',
  'timezone',
  'fullscreen',
  'refresh',
  'notification',
  'lockScreenBtn',
  'logoutBtn',
]

const DEFAULT_WIDGET_POSITIONS: Record<WidgetKey, WidgetPosition> =
  Object.fromEntries(
    DEFAULT_WIDGET_ORDER.map((key) => [
      key,
      key === 'preferences' ? 'auto' : 'header',
    ])
  ) as Record<WidgetKey, WidgetPosition>

export const DEFAULT_WIDGET_PREFERENCES: WidgetPreferences = {
  order: DEFAULT_WIDGET_ORDER,
  position: DEFAULT_WIDGET_POSITIONS,
  visibility: Object.fromEntries(
    DEFAULT_WIDGET_ORDER.map((key) => [key, true])
  ) as Record<WidgetKey, boolean>,
}

interface WidgetPreferenceState extends WidgetPreferences {
  setPosition: (key: WidgetKey, position: WidgetPosition) => void
  setVisible: (key: WidgetKey, visible: boolean) => void
  setOrder: (order: WidgetKey[]) => void
  reorderWidgets: (fromKey: WidgetKey, toKey: WidgetKey) => void
  reset: () => void
}

export const useWidgetPreferenceStore = create<WidgetPreferenceState>()(
  persist(
    (set) => ({
      order: [...DEFAULT_WIDGET_ORDER],
      position: { ...DEFAULT_WIDGET_POSITIONS },
      visibility: { ...DEFAULT_WIDGET_PREFERENCES.visibility },
      setPosition: (key, position) =>
        set((state) => ({
          position: { ...state.position, [key]: position },
          visibility: { ...state.visibility, [key]: position !== 'none' },
        })),
      setVisible: (key, visible) =>
        set((state) => {
          const current = state.position[key]
          const position: WidgetPosition = visible
            ? current === 'none'
              ? 'header'
              : current
            : 'none'
          return {
            position: { ...state.position, [key]: position },
            visibility: { ...state.visibility, [key]: visible },
          }
        }),
      setOrder: (order) => set({ order }),
      reorderWidgets: (fromKey, toKey) =>
        set((state) => {
          const from = state.order.indexOf(fromKey)
          const to = state.order.indexOf(toKey)
          if (from === -1 || to === -1 || from === to) return state

          const order = [...state.order]
          const [moved] = order.splice(from, 1)
          order.splice(to, 0, moved)
          return { order }
        }),
      reset: () =>
        set({
          order: [...DEFAULT_WIDGET_ORDER],
          position: { ...DEFAULT_WIDGET_POSITIONS },
          visibility: { ...DEFAULT_WIDGET_PREFERENCES.visibility },
        }),
    }),
    {
      name: WIDGET_PREFERENCE_STORAGE_KEY,
      partialize: ({ order, visibility, position }) => ({
        order,
        visibility,
        position,
      }),
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<WidgetPreferences>
        return {
          ...current,
          ...saved,
          position: { ...current.position, ...saved.position },
          visibility: { ...current.visibility, ...saved.visibility },
        }
      },
    }
  )
)

export type WidgetPositionContext = {
  headerEnabled: boolean
  contentMaximized: boolean
  isMobile: boolean
  isFullContent?: boolean
}

export function resolveWidgetPosition(
  key: WidgetKey,
  position: WidgetPosition,
  context: WidgetPositionContext
): WidgetPosition {
  if (key !== 'preferences' || position !== 'auto') return position

  const fixed =
    context.contentMaximized ||
    context.isFullContent ||
    context.isMobile ||
    !context.headerEnabled

  return fixed ? 'fixed' : 'header'
}
