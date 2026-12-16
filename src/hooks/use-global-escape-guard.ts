import { useShortcutKeysStore } from '@/stores/shortcut-keys-store'

const ESCAPE_REASONS = new Set(['escape-key', 'close-watcher'])

export type PopupChangeDetails = {
  reason?: string
  cancel?: () => void
}

export function isEscapeReason(details?: PopupChangeDetails) {
  return !!details?.reason && ESCAPE_REASONS.has(details.reason)
}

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
