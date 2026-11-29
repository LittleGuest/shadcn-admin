import { afterEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { FullScreen } from './fullscreen'

afterEach(() => {
  Reflect.deleteProperty(document, 'fullscreenElement')
  Reflect.deleteProperty(document.documentElement, 'requestFullscreen')
})

describe('FullScreen', () => {
  it('requests fullscreen when the button is clicked', async () => {
    const requestFullscreen = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(document.documentElement, 'requestFullscreen', {
      configurable: true,
      value: requestFullscreen,
    })

    const screen = await render(<FullScreen />)
    await userEvent.click(
      screen.getByRole('button', { name: /^enter full screen$/i })
    )

    expect(requestFullscreen).toHaveBeenCalledTimes(1)
  })

  it('shows the exit action while the document is fullscreen', async () => {
    Object.defineProperty(document, 'fullscreenElement', {
      configurable: true,
      value: document.documentElement,
    })

    const screen = await render(<FullScreen />)

    await expect
      .element(screen.getByRole('button', { name: /^exit full screen$/i }))
      .toBeInTheDocument()
  })
})
