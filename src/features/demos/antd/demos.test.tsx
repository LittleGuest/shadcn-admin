import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { LayoutProvider } from '@/context/layout-provider'
import { AntDesignDemoContent } from './components/demo-content'
import { AntDesignDemo } from './index'

const toastMock = vi.hoisted(() => ({
  error: vi.fn(),
  info: vi.fn(),
  success: vi.fn(),
  warning: vi.fn(),
}))

vi.mock('sonner', () => ({ toast: toastMock }))

describe('AntDesignDemoContent', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the page header title and every demo section', async () => {
    // The title/description live in the page header (vben's `Page`), the demo
    // cards in the content component.
    const screen = await render(
      <LayoutProvider>
        <AntDesignDemo />
      </LayoutProvider>
    )

    await expect
      .element(
        screen.getByRole('heading', {
          name: /ant design vue component demo/i,
        })
      )
      .toBeInTheDocument()
    expect(
      screen.container.querySelector('[data-layout-region="page-header"]')
    ).not.toBeNull()
    await expect.element(screen.getByText(/^buttons$/i)).toBeInTheDocument()
    await expect.element(screen.getByText(/^message$/i)).toBeInTheDocument()
    await expect
      .element(screen.getByText(/^notification$/i))
      .toBeInTheDocument()
  })

  it('shows a message toast when clicking the message buttons', async () => {
    const screen = await render(<AntDesignDemoContent />)

    // Buttons named "Info" appear in the buttons, message and notification cards.
    const infoButtons = screen.getByRole('button', { name: /^info$/i }).all()
    await userEvent.click(infoButtons[1])

    expect(toastMock.info).toHaveBeenCalledWith(
      'How many roads must a man walk down',
      { duration: undefined }
    )
  })

  it('shows a notification toast when clicking the notification buttons', async () => {
    const screen = await render(<AntDesignDemoContent />)

    const infoButtons = screen.getByRole('button', { name: /^info$/i }).all()
    await userEvent.click(infoButtons[2])

    expect(toastMock.info).toHaveBeenCalledWith('Say something', {
      duration: 2500,
    })
  })
})
