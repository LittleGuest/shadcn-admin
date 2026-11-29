import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { Notification } from './notification'

// Notification uses the router for its "navigation example" items; the test
// renders it outside a RouterProvider, so stub `useNavigate`.
vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  }
})

async function openNotifications() {
  const screen = await render(<Notification />)
  await userEvent.click(
    screen.getByRole('button', { name: /^notifications$/i })
  )
  return screen
}

describe('Notification', () => {
  it('opens the popover and lists notifications', async () => {
    const screen = await openNotifications()

    await expect
      .element(screen.getByText(/^you have 14 new weekly reports$/i))
      .toBeInTheDocument()
    await expect
      .element(screen.getByText(/^zhu pianyou replied to you$/i))
      .toBeInTheDocument()
  })

  it('clears all notifications and shows the empty state', async () => {
    const screen = await openNotifications()

    await userEvent.click(
      screen.getByRole('button', { name: /^clear notifications$/i })
    )

    await expect.element(screen.getByText(/^no data$/i)).toBeInTheDocument()
  })
})
