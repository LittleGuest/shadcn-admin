import { clearCookies } from '@/test-utils/cookies'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { getCookie } from '@/lib/cookies'
import { ThemeProvider, useTheme } from './theme-provider'

const THEME_VARIABLES = [
  '--primary',
  '--primary-foreground',
  '--sidebar-primary',
  '--sidebar-primary-foreground',
  '--ring',
  '--radius',
  '--font-size-base',
]

function clearThemeVariables() {
  const root = document.documentElement
  THEME_VARIABLES.forEach((name) => root.style.removeProperty(name))
  root.classList.remove('light', 'dark', 'grayscale-mode', 'invert-mode')
}

function Harness() {
  const {
    setPrimaryColor,
    setRadius,
    setFontSize,
    setTheme,
    setGrayMode,
    setWeakMode,
    resetPrimaryColor,
    resetRadius,
    resetFontSize,
    resetGrayMode,
    resetWeakMode,
  } = useTheme()

  return (
    <div>
      <button type='button' onClick={() => setPrimaryColor('violet')}>
        violet
      </button>
      <button type='button' onClick={() => setPrimaryColor('zinc')}>
        zinc
      </button>
      <button
        type='button'
        onClick={() => setPrimaryColor('custom', '#2563eb')}
      >
        custom
      </button>
      <button type='button' onClick={() => setRadius('0.5')}>
        radius-half
      </button>
      <button type='button' onClick={() => setFontSize(20)}>
        font-size-20
      </button>
      <button type='button' onClick={() => setFontSize(30)}>
        font-size-too-large
      </button>
      <button type='button' onClick={() => setTheme('dark')}>
        dark
      </button>
      <button type='button' onClick={() => setGrayMode(true)}>
        gray-mode
      </button>
      <button type='button' onClick={() => setWeakMode(true)}>
        weak-mode
      </button>
      <button
        type='button'
        onClick={() => {
          resetPrimaryColor()
          resetRadius()
          resetFontSize()
          resetGrayMode()
          resetWeakMode()
        }}
      >
        reset
      </button>
    </div>
  )
}

async function renderHarness() {
  return await render(
    <ThemeProvider defaultTheme='light'>
      <Harness />
    </ThemeProvider>
  )
}

describe('ThemeProvider theme customization', () => {
  beforeEach(() => {
    clearCookies()
    clearThemeVariables()
  })

  afterEach(() => {
    clearCookies()
    clearThemeVariables()
  })

  it('applies a preset primary color and persists it', async () => {
    const screen = await renderHarness()

    await userEvent.click(screen.getByRole('button', { name: 'violet' }))

    await vi.waitFor(() => expect(getCookie('vite-ui-primary')).toBe('violet'))
    await vi.waitFor(() => {
      const root = document.documentElement
      expect(root.style.getPropertyValue('--primary')).toBe('hsl(245 82% 67%)')
      expect(root.style.getPropertyValue('--primary-foreground')).toBe(
        'hsl(0 0% 100%)'
      )
      expect(root.style.getPropertyValue('--sidebar-primary')).toBe(
        'hsl(245 82% 67%)'
      )
    })
  })

  it('uses the dark variant of a preset in dark mode', async () => {
    const screen = await renderHarness()

    await userEvent.click(screen.getByRole('button', { name: 'dark' }))
    await userEvent.click(screen.getByRole('button', { name: 'zinc' }))

    await vi.waitFor(() =>
      expect(document.documentElement.style.getPropertyValue('--primary')).toBe(
        'hsl(0 0% 98%)'
      )
    )
    await vi.waitFor(() =>
      expect(
        document.documentElement.style.getPropertyValue('--primary-foreground')
      ).toBe('hsl(240 6% 10%)')
    )
  })

  it('applies a custom color with a readable foreground', async () => {
    const screen = await renderHarness()

    await userEvent.click(screen.getByRole('button', { name: 'custom' }))

    await vi.waitFor(() =>
      expect(document.documentElement.style.getPropertyValue('--primary')).toBe(
        'hsl(221 83% 53%)'
      )
    )
    expect(getCookie('vite-ui-primary')).toBe('custom')
    expect(getCookie('vite-ui-primary-custom')).toBe('#2563eb')
  })

  it('applies and persists the radius', async () => {
    const screen = await renderHarness()

    await userEvent.click(screen.getByRole('button', { name: 'radius-half' }))

    await vi.waitFor(() => expect(getCookie('vite-ui-radius')).toBe('0.5'))
    await vi.waitFor(() =>
      expect(document.documentElement.style.getPropertyValue('--radius')).toBe(
        '0.5rem'
      )
    )
  })

  it('applies and persists the font size within the allowed range', async () => {
    const screen = await renderHarness()

    await userEvent.click(screen.getByRole('button', { name: 'font-size-20' }))

    await vi.waitFor(() => expect(getCookie('vite-ui-font-size')).toBe('20'))
    await vi.waitFor(() =>
      expect(
        document.documentElement.style.getPropertyValue('--font-size-base')
      ).toBe('20px')
    )

    await userEvent.click(
      screen.getByRole('button', { name: 'font-size-too-large' })
    )

    await vi.waitFor(() => expect(getCookie('vite-ui-font-size')).toBe('22'))
  })

  it('applies and persists the gray and weak color modes', async () => {
    const screen = await renderHarness()

    await userEvent.click(screen.getByRole('button', { name: 'gray-mode' }))
    await userEvent.click(screen.getByRole('button', { name: 'weak-mode' }))

    await vi.waitFor(() => {
      const root = document.documentElement
      expect(root.classList.contains('grayscale-mode')).toBe(true)
      expect(root.classList.contains('invert-mode')).toBe(true)
    })
    expect(getCookie('vite-ui-gray-mode')).toBe('true')
    expect(getCookie('vite-ui-weak-mode')).toBe('true')
  })

  it('resets color, radius and font size back to the app defaults', async () => {
    const screen = await renderHarness()

    await userEvent.click(screen.getByRole('button', { name: 'violet' }))
    await userEvent.click(screen.getByRole('button', { name: 'radius-half' }))
    await userEvent.click(screen.getByRole('button', { name: 'font-size-20' }))
    await userEvent.click(screen.getByRole('button', { name: 'gray-mode' }))
    await userEvent.click(screen.getByRole('button', { name: 'weak-mode' }))

    await userEvent.click(screen.getByRole('button', { name: 'reset' }))

    await vi.waitFor(() => expect(getCookie('vite-ui-primary')).toBeUndefined())
    await vi.waitFor(() => expect(getCookie('vite-ui-radius')).toBeUndefined())
    await vi.waitFor(() =>
      expect(getCookie('vite-ui-font-size')).toBeUndefined()
    )
    await vi.waitFor(() => {
      const root = document.documentElement
      expect(root.style.getPropertyValue('--primary')).toBe('')
      expect(root.style.getPropertyValue('--radius')).toBe('')
      expect(root.style.getPropertyValue('--font-size-base')).toBe('16px')
      expect(root.classList.contains('grayscale-mode')).toBe(false)
      expect(root.classList.contains('invert-mode')).toBe(false)
    })
  })
})
