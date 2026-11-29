import { clearCookies } from '@/test-utils/cookies'
import { beforeEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { getCookie, setCookie } from '@/lib/cookies'
import {
  CONTENT_COMPACT_WIDTH,
  LayoutProvider,
  useLayout,
} from '@/context/layout-provider'
import { Main } from './main'

function Harness() {
  const { contentCompact, setContentCompact } = useLayout()
  return (
    <div>
      <button
        type='button'
        onClick={() =>
          setContentCompact(contentCompact === 'compact' ? 'wide' : 'compact')
        }
      >
        toggle content width
      </button>
      <Main data-testid='main'>content</Main>
    </div>
  )
}

async function renderMain() {
  return await render(
    <LayoutProvider>
      <Harness />
    </LayoutProvider>
  )
}

describe('Main content width', () => {
  beforeEach(() => {
    clearCookies()
  })

  it('renders full width by default', async () => {
    const screen = await renderMain()

    await expect
      .element(screen.getByTestId('main'))
      .toHaveAttribute('data-content-compact', 'wide')
    expect(
      (screen.getByTestId('main').element() as HTMLElement).style.maxWidth
    ).toBe('')
  })

  it('applies the compact width from the saved preference', async () => {
    setCookie('layout_content_compact', 'compact')

    const screen = await renderMain()

    await expect
      .element(screen.getByTestId('main'))
      .toHaveAttribute('data-content-compact', 'compact')
    expect(
      (screen.getByTestId('main').element() as HTMLElement).style.maxWidth
    ).toBe(`${CONTENT_COMPACT_WIDTH}px`)
  })

  it('updates the content width when the preference changes', async () => {
    const screen = await renderMain()

    await userEvent.click(
      screen.getByRole('button', { name: /toggle content width/i })
    )

    await expect
      .element(screen.getByTestId('main'))
      .toHaveAttribute('data-content-compact', 'compact')
    expect(getCookie('layout_content_compact')).toBe('compact')
  })
})
