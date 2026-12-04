import { useEffect, useState } from 'react'
import { usePreferencesUiStore } from '@/stores/preferences-ui-store'
import { useShortcutKeysStore } from '@/stores/shortcut-keys-store'
import { LockScreenDialog } from '@/components/lock-screen'
import { SignOutDialog } from '@/components/sign-out-dialog'

/**
 * Global keyboard shortcuts, mirroring vben's `shortcutKeys` preferences:
 * - `Alt + L` opens the lock-screen dialog.
 * - `Alt + Q` opens the sign-out dialog.
 * - `Alt + P` opens the preferences drawer.
 */
export function GlobalShortcuts() {
  const enabled = useShortcutKeysStore((state) => state.enabled)
  const globalLockScreen = useShortcutKeysStore(
    (state) => state.globalLockScreen
  )
  const globalLogout = useShortcutKeysStore((state) => state.globalLogout)
  const globalPreferences = useShortcutKeysStore(
    (state) => state.globalPreferences
  )
  const requestOpenPreferences = usePreferencesUiStore(
    (state) => state.requestOpen
  )

  const [lockOpen, setLockOpen] = useState(false)
  const [signOutOpen, setSignOutOpen] = useState(false)

  useEffect(() => {
    if (!enabled) return

    const onKeyDown = (event: KeyboardEvent) => {
      // Only plain `Alt + key` chords, ignoring auto-repeat.
      if (
        !event.altKey ||
        event.repeat ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      ) {
        return
      }

      if (event.code === 'KeyL' && globalLockScreen) {
        event.preventDefault()
        setLockOpen(true)
      } else if (event.code === 'KeyQ' && globalLogout) {
        event.preventDefault()
        setSignOutOpen(true)
      } else if (event.code === 'KeyP' && globalPreferences) {
        event.preventDefault()
        requestOpenPreferences()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [
    enabled,
    globalLockScreen,
    globalLogout,
    globalPreferences,
    requestOpenPreferences,
  ])

  return (
    <>
      <LockScreenDialog open={lockOpen} onOpenChange={setLockOpen} />
      <SignOutDialog open={signOutOpen} onOpenChange={setSignOutOpen} />
    </>
  )
}
