import { afterEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { BackTop } from './back-top'

function mockScrollTop(value: number) {
  return vi
    .spyOn(document.documentElement, 'scrollTop', 'get')
    .mockReturnValue(value)
}

describe('BackTop', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('is hidden until the page is scrolled far enough', async () => {
    const scrollTop = mockScrollTop(0)
    const screen = await render(<BackTop />)

    expect(
      screen.getByRole('button', { name: /^back to top$/i }).query()
    ).toBeNull()

    scrollTop.mockReturnValue(500)
    window.dispatchEvent(new Event('scroll'))

    await expect
      .element(screen.getByRole('button', { name: /^back to top$/i }))
      .toBeInTheDocument()
  })

  it('scrolls back to the top when clicked', async () => {
    mockScrollTop(500)
    const scrollTo = vi
      .spyOn(window, 'scrollTo')
      .mockImplementation(() => undefined)
    const screen = await render(<BackTop />)

    await userEvent.click(
      screen.getByRole('button', { name: /^back to top$/i })
    )

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
  })
})
