import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import {
  DEFAULT_SHORTCUT_KEYS_PREFERENCES,
  useShortcutKeysStore,
} from '@/stores/shortcut-keys-store'
import { GlobalShortcuts } from './global-shortcuts'

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    useLocation: () => ({ href: '/' }),
    useNavigate: () => vi.fn(),
  }
})

const LOCK_DIALOG_TITLE = /^lock screen$/i
const PASSWORD_PLACEHOLDER = /^please enter password$/i

function resetStore() {
  localStorage.removeItem('shortcut-keys-preference-storage')
  useShortcutKeysStore.setState({ ...DEFAULT_SHORTCUT_KEYS_PREFERENCES })
}

describe('GlobalShortcuts', () => {
  beforeEach(resetStore)

  it('opens the lock-screen dialog with Alt + L', async () => {
    const screen = await render(<GlobalShortcuts />)

    await userEvent.keyboard('{Alt>}l{/Alt}')

    await expect
      .element(screen.getByPlaceholder(PASSWORD_PLACEHOLDER))
      .toBeInTheDocument()
  })

  it('opens the sign-out dialog with Alt + Q', async () => {
    const screen = await render(<GlobalShortcuts />)

    await userEvent.keyboard('{Alt>}q{/Alt}')

    await expect
      .element(screen.getByText(/are you sure you want to sign out/i))
      .toBeInTheDocument()
  })

  it('does nothing when the master switch is disabled', async () => {
    useShortcutKeysStore.setState({ enabled: false })
    const screen = await render(<GlobalShortcuts />)

    await userEvent.keyboard('{Alt>}l{/Alt}')

    await expect
      .element(screen.getByText(LOCK_DIALOG_TITLE))
      .not.toBeInTheDocument()
  })

  it('does nothing when a single shortcut is disabled', async () => {
    useShortcutKeysStore.setState({ globalLockScreen: false })
    const screen = await render(<GlobalShortcuts />)

    await userEvent.keyboard('{Alt>}l{/Alt}')

    await expect
      .element(screen.getByText(LOCK_DIALOG_TITLE))
      .not.toBeInTheDocument()
  })
})
