import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { useTabbarStore } from '@/stores/tabbar-store'
import { RefreshButton } from './refresh'

const router = vi.hoisted(() => ({
  invalidate: vi.fn(() => Promise.resolve()),
}))

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()

  return {
    ...actual,
    useRouter: () => ({ invalidate: router.invalidate }),
  }
})

describe('RefreshButton', () => {
  beforeEach(() => {
    useTabbarStore.setState({ refreshToken: 0 })
    router.invalidate.mockReset()
  })

  it('refreshes the page content when clicked', async () => {
    const screen = await render(<RefreshButton />)

    await userEvent.click(screen.getByRole('button', { name: /^refresh$/i }))

    expect(useTabbarStore.getState().refreshToken).toBe(1)
    expect(router.invalidate).toHaveBeenCalled()
  })
})
