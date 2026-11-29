import { afterEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { useWatermarkStore } from '@/stores/watermark-store'
import { ThemeProvider } from '@/context/theme-provider'
import { Watermark } from './watermark'

function resetWatermark() {
  localStorage.removeItem('watermark-storage')
  useWatermarkStore.setState({ enabled: false, content: '' })
}

afterEach(resetWatermark)

describe('Watermark', () => {
  it('renders nothing while disabled', async () => {
    const screen = await render(
      <ThemeProvider>
        <Watermark />
      </ThemeProvider>
    )

    expect(
      screen.container.querySelector('[data-testid="watermark"]')
    ).toBeNull()
  })

  it('renders a repeating tile once enabled', async () => {
    useWatermarkStore.setState({ enabled: true, content: 'Acme Corp' })

    const screen = await render(
      <ThemeProvider>
        <Watermark />
      </ThemeProvider>
    )

    const element = screen.container.querySelector<HTMLElement>(
      '[data-testid="watermark"]'
    )

    expect(element).not.toBeNull()
    expect(element?.style.backgroundImage).toContain('data:image/png')
    expect(element?.style.backgroundRepeat).toBe('repeat')
    expect(element?.getAttribute('aria-hidden')).toBe('true')
  })
})
