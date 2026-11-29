import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { getVersionTag } from '@/lib/check-updates'
import {
  DEFAULT_SHORTCUT_KEYS_PREFERENCES,
  useShortcutKeysStore,
} from '@/stores/shortcut-keys-store'
import { CheckUpdates } from './check-updates'

vi.mock('@/lib/check-updates', () => ({
  getVersionTag: vi.fn(),
}))

const getVersionTagMock = vi.mocked(getVersionTag)

describe('CheckUpdates', () => {
  beforeEach(() => {
    getVersionTagMock.mockReset()
    useShortcutKeysStore.setState({ ...DEFAULT_SHORTCUT_KEYS_PREFERENCES })
  })

  it('prompts to refresh when the deployed version changes', async () => {
    getVersionTagMock.mockResolvedValueOnce('v1').mockResolvedValue('v2')

    const screen = await render(<CheckUpdates checkUpdatesInterval={0.001} />)

    await expect
      .element(screen.getByText(/^new version available$/i))
      .toBeInTheDocument()
  })

  it('does not prompt while the version stays the same', async () => {
    getVersionTagMock.mockResolvedValue('v1')

    const screen = await render(<CheckUpdates checkUpdatesInterval={0.001} />)
    await new Promise((resolve) => setTimeout(resolve, 180))

    await expect
      .element(screen.getByRole('alertdialog'))
      .not.toBeInTheDocument()
  })

  it('closes the prompt without reloading when cancelled', async () => {
    getVersionTagMock.mockResolvedValueOnce('v1').mockResolvedValue('v2')

    const screen = await render(<CheckUpdates checkUpdatesInterval={0.001} />)
    await expect.element(screen.getByRole('alertdialog')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /^cancel$/i }))

    await expect
      .element(screen.getByRole('alertdialog'))
      .not.toBeInTheDocument()
  })

  it('stays open when Escape is pressed, even with the escape shortcut enabled', async () => {
    useShortcutKeysStore.setState({ enabled: true, globalEscape: true })
    getVersionTagMock.mockResolvedValueOnce('v1').mockResolvedValue('v2')

    const screen = await render(<CheckUpdates checkUpdatesInterval={0.001} />)
    await expect.element(screen.getByRole('alertdialog')).toBeInTheDocument()

    await userEvent.keyboard('{Escape}')

    await expect.element(screen.getByRole('alertdialog')).toBeInTheDocument()
  })
})
