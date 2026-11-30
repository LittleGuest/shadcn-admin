import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, type RenderResult } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { useShortcutKeysStore } from '@/stores/shortcut-keys-store'
import { SearchProvider } from '@/context/search-provider'

const SEARCH_PLACEHOLDER = 'Search Navigation'
const SEARCH_HISTORY_KEY = `__search-history-${window.location.hostname}__`

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
}))

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    useNavigate: () => mocks.navigate,
  }
})

type ShortcutModifier = 'Control' | 'Meta'

async function renderWithSearchProvider() {
  return await render(<SearchProvider>{null}</SearchProvider>)
}

/**
 * Open the palette by shortcut, retrying while the keydown listener may not be mounted yet.
 * Waits between attempts so a successful toggle is not immediately undone by a second chord.
 */
async function openCommandPalette(
  screen: RenderResult,
  modifier: ShortcutModifier = 'Control'
) {
  await vi.waitFor(
    async () => {
      const isCommandPaletteOpen =
        document.querySelector(`[placeholder="${SEARCH_PLACEHOLDER}"]`) !== null

      if (!isCommandPaletteOpen) {
        await userEvent.keyboard(`{${modifier}>}k{/${modifier}}`)
      }

      await expect
        .element(screen.getByPlaceholder(SEARCH_PLACEHOLDER))
        .toBeInTheDocument()
    },
    { interval: 50, timeout: 5000 }
  )
}

describe('SearchProvider and CommandMenu', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.removeItem('shortcut-keys-preference-storage')
    localStorage.removeItem(SEARCH_HISTORY_KEY)
    useShortcutKeysStore.setState({ enabled: true, globalSearch: true })
  })

  it('renders the search palette with an empty history hint when opened', async () => {
    const screen = await renderWithSearchProvider()
    const { getByPlaceholder, getByText } = screen

    await openCommandPalette(screen)

    await expect
      .element(getByPlaceholder(SEARCH_PLACEHOLDER))
      .toBeInTheDocument()
    await expect.element(getByText('No Search History')).toBeInTheDocument()
  })

  it('does not show the dialog content when search is closed', async () => {
    const { getByPlaceholder } = await renderWithSearchProvider()

    await expect
      .element(getByPlaceholder(SEARCH_PLACEHOLDER))
      .not.toBeInTheDocument()
  })

  it.each([
    ['Ctrl', 'Control'],
    ['Cmd', 'Meta'],
  ] as const)(
    'opens the search palette when %s + K is pressed',
    async (_label, modifier) => {
      const screen = await renderWithSearchProvider()

      await expect
        .element(screen.getByPlaceholder(SEARCH_PLACEHOLDER))
        .not.toBeInTheDocument()

      await openCommandPalette(screen, modifier)

      await expect
        .element(screen.getByPlaceholder(SEARCH_PLACEHOLDER))
        .toBeInTheDocument()
    }
  )

  it('does not open the palette when the search shortcut is disabled', async () => {
    useShortcutKeysStore.setState({ globalSearch: false })
    const screen = await renderWithSearchProvider()

    await userEvent.keyboard('{Control>}k{/Control}')

    await expect
      .element(screen.getByPlaceholder(SEARCH_PLACEHOLDER))
      .not.toBeInTheDocument()
  })

  it('navigates to a top-level route and closes the palette when a nav item is selected', async () => {
    const screen = await renderWithSearchProvider()
    const { getByPlaceholder, getByRole } = screen

    await openCommandPalette(screen)

    await userEvent.fill(getByPlaceholder(SEARCH_PLACEHOLDER), 'tasks')
    await userEvent.click(getByRole('option', { name: /Tasks/ }))

    expect(mocks.navigate).toHaveBeenCalledWith({ to: '/tasks' })
    await expect
      .element(screen.getByPlaceholder(SEARCH_PLACEHOLDER))
      .not.toBeInTheDocument()
  })

  it('filters with a fuzzy match and navigates to a nested item', async () => {
    const screen = await renderWithSearchProvider()
    const { getByPlaceholder, getByRole } = screen

    await openCommandPalette(screen)

    await userEvent.fill(getByPlaceholder(SEARCH_PLACEHOLDER), 'acc')

    await expect
      .element(getByRole('option', { name: /Account/ }))
      .toBeInTheDocument()

    await userEvent.click(getByRole('option', { name: /Account/ }))

    expect(mocks.navigate).toHaveBeenCalledWith({ to: '/settings/account' })
  })

  it('moves the selection with the arrow keys and selects with Enter', async () => {
    const screen = await renderWithSearchProvider()
    const { getByPlaceholder, getByRole } = screen

    await openCommandPalette(screen)

    await userEvent.fill(getByPlaceholder(SEARCH_PLACEHOLDER), 'sign')

    const options = getByRole('option').elements()
    expect(options.length).toBeGreaterThan(1)
    expect(options[0]).toHaveAttribute('aria-selected', 'true')

    await userEvent.keyboard('{ArrowDown}')
    expect(options[0]).toHaveAttribute('aria-selected', 'false')
    expect(options[1]).toHaveAttribute('aria-selected', 'true')

    await userEvent.keyboard('{Enter}')
    expect(mocks.navigate).toHaveBeenCalledTimes(1)
  })

  it('remembers the selection as search history and allows removing it', async () => {
    const screen = await renderWithSearchProvider()
    const { getByPlaceholder, getByText, getByRole } = screen

    await openCommandPalette(screen)
    await userEvent.fill(getByPlaceholder(SEARCH_PLACEHOLDER), 'tasks')
    await userEvent.click(getByRole('option', { name: /Tasks/ }))
    expect(JSON.parse(localStorage.getItem(SEARCH_HISTORY_KEY) ?? '[]')).toEqual(
      [{ url: '/tasks', titleKey: 'nav.items.tasks' }]
    )

    await openCommandPalette(screen)
    await expect.element(getByText('Search History')).toBeInTheDocument()
    await expect.element(getByPlaceholder(SEARCH_PLACEHOLDER)).toBeInTheDocument()
    await userEvent.click(getByRole('button', { name: 'Remove Tasks' }))

    await expect.element(getByText('No Search History')).toBeInTheDocument()
    expect(localStorage.getItem(SEARCH_HISTORY_KEY)).toBe('[]')
  })

  it('shows an empty state when the filter matches nothing', async () => {
    const screen = await renderWithSearchProvider()

    await openCommandPalette(screen)

    await userEvent.fill(
      screen.getByPlaceholder(SEARCH_PLACEHOLDER),
      'zzzz-no-match-xxxx'
    )

    await expect
      .element(screen.getByText('No Search Results Found'))
      .toBeInTheDocument()
    await expect
      .element(screen.getByText('"zzzz-no-match-xxxx"'))
      .toBeInTheDocument()
  })

  it('shows the empty history hint when nothing has been searched yet', async () => {
    const screen = await renderWithSearchProvider()

    await openCommandPalette(screen)

    await expect
      .element(screen.getByText('No Search History'))
      .toBeInTheDocument()
  })
})
