import { clearCookies } from '@/test-utils/cookies'
import { afterEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import {
  DEFAULT_THEME_PREFERENCES,
  useThemePreferenceStore,
} from '@/stores/theme-preference-store'
import { setCookie } from '@/lib/cookies'
import { LayoutProvider } from '@/context/layout-provider'
import { SidebarProvider } from '@/components/ui/sidebar'
import { Header } from './header'

function resetThemePreferences() {
  localStorage.removeItem('theme-preference-storage')
  useThemePreferenceStore.setState({ ...DEFAULT_THEME_PREFERENCES })
}

afterEach(resetThemePreferences)

async function renderHeader() {
  return await render(
    <SidebarProvider>
      <Header />
    </SidebarProvider>
  )
}

describe('Header appearance', () => {
  it('uses the page palette by default', async () => {
    const screen = await renderHeader()

    const header = screen.container.querySelector<HTMLElement>(
      '[data-slot="layout-header"]'
    )

    expect(header).not.toBeNull()
    expect(header?.classList.contains('dark')).toBe(false)
  })

  it('applies the dark palette when the semi dark header preference is on', async () => {
    useThemePreferenceStore.setState({ semiDarkHeader: true })

    const screen = await renderHeader()

    const header = screen.container.querySelector<HTMLElement>(
      '[data-slot="layout-header"]'
    )

    expect(header?.classList.contains('dark')).toBe(true)
    expect(header?.classList.contains('bg-background')).toBe(true)
  })

  it('paints its own surface and bottom border', async () => {
    const screen = await renderHeader()

    const header = screen.container.querySelector<HTMLElement>(
      '[data-slot="layout-header"]'
    )

    // vben's `LayoutHeader` is `border-b border-border bg-header`, which also
    // draws the divider between the header and the tabbar below it.
    expect(header?.classList.contains('border-b')).toBe(true)
    expect(header?.classList.contains('border-border')).toBe(true)
    expect(header?.classList.contains('bg-background')).toBe(true)
  })

  it('sizes the header from the shared height token', async () => {
    const screen = await renderHeader()

    const header = screen.container.querySelector<HTMLElement>(
      '[data-slot="layout-header"]'
    )

    // Matches vben's default `header.height` (50px) through the CSS variable
    // that the tabbar offset and sidebar brand row also read.
    expect(header?.classList.contains('h-(--layout-header-height)')).toBe(true)
  })
})

describe('Header header-sidebar layout', () => {
  afterEach(() => clearCookies())

  it('spans the full width with the brand and no sidebar trigger', async () => {
    setCookie('layout_type', 'header-sidebar-nav')
    const screen = await render(
      <LayoutProvider>
        <SidebarProvider>
          <Header />
        </SidebarProvider>
      </LayoutProvider>
    )

    const header = screen.container.querySelector<HTMLElement>(
      '[data-slot="layout-header"]'
    )

    expect(header?.classList.contains('fixed')).toBe(true)
    expect(
      screen.container.querySelector('[data-slot="header-brand"]')
    ).not.toBeNull()
    expect(
      screen.container.querySelector('[data-slot="sidebar-trigger"]')
    ).toBeNull()
  })
})
