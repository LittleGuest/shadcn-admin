import { useShortcutKeysStore } from '@/stores/shortcut-keys-store'

/** Reasons Base UI emits when a popup is dismissed by pressing `Esc`. */
const ESCAPE_REASONS = new Set(['escape-key', 'close-watcher'])

export type PopupChangeDetails = {
  reason?: string
  cancel?: () => void
}

/** Whether Base UI is closing the popup because of an `Esc` key press. */
export function isEscapeReason(details?: PopupChangeDetails) {
  return !!details?.reason && ESCAPE_REASONS.has(details.reason)
}

/**
 * Mirrors vben's `shortcutKeys.globalEscape` preference: when the master switch
 * or the `Esc` shortcut is disabled, global modals and drawers must stay open
 * when `Esc` is pressed.
 */
export function useGlobalEscapeGuard() {
  const enabled = useShortcutKeysStore((state) => state.enabled)
  const globalEscape = useShortcutKeysStore((state) => state.globalEscape)

  return (details?: PopupChangeDetails) => {
    if (enabled && globalEscape) return false
    if (!isEscapeReason(details)) return false
    details!.cancel?.()
    return true
  }
}
