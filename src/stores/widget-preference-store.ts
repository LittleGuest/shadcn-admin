import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const WIDGET_PREFERENCE_STORAGE_KEY = 'widget-preference-storage'

/** Header widgets that can be shown, hidden or reordered. */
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

/**
 * Where a widget is rendered. Mirrors vben's `widget.*ButtonPosition`:
 * - `auto`: only for the preferences button, falls back to `fixed` or `header`
 *   depending on the current layout (vben's `preferencesButtonPosition`).
 * - `fixed`: floating on the right edge of the viewport (preferences only).
 * - `header`: inline in the layout header.
 * - `user-dropdown`: inside the user dropdown menu.
 * - `none`: hidden.
 */
export type WidgetPosition =
  | 'auto'
  | 'fixed'
  | 'header'
  | 'none'
  | 'user-dropdown'

export type WidgetPreferences = {
  /** Header widget order. Matches vben `widget.order`. */
  order: WidgetKey[]
  /** Where each widget is rendered. Matches vben's `widget.*ButtonPosition`. */
  position: Record<WidgetKey, WidgetPosition>
  /** Whether each widget is rendered. Kept in sync with `position`. */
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

// vben renders every widget in the header by default. The preferences button
// uses `auto`, which keeps it in the header while the header is available.
const DEFAULT_WIDGET_POSITIONS: Record<WidgetKey, WidgetPosition> =
  Object.fromEntries(
    DEFAULT_WIDGET_ORDER.map((key) => [
      key,
      key === 'preferences' ? 'auto' : 'header',
    ])
  ) as Record<WidgetKey, WidgetPosition>

// Defaults mirror vben's `widget.order` / button positions.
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
  /** Move a widget before another one, used by drag & drop reordering. */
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
      // Older persisted state has no `position`; keep defaults for those keys.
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
  /** Whether the layout header is visible. */
  headerEnabled: boolean
  /** Whether the tabbar is in content-maximize mode. */
  contentMaximized: boolean
  isMobile: boolean
  /** Whether the current layout hides the header region entirely. */
  isFullContent?: boolean
}

/**
 * Resolve a widget position, mirroring vben's `preferencesButtonPosition`
 * `auto` fallback: the button is rendered in the header, and only floats on
 * the right edge when there is no header to host it (vben's
 * `isShowHeaderNav` is simply `header.enable`), when the layout is
 * `full-content`, on mobile, or while the content area is maximized.
 */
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
