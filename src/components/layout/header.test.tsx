import { clearCookies } from '@/test-utils/cookies'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import {
  DEFAULT_THEME_PREFERENCES,
  useThemePreferenceStore,
} from '@/stores/theme-preference-store'
import { setCookie } from '@/lib/cookies'
import { LayoutProvider } from '@/context/layout-provider'
import { SidebarProvider } from '@/components/ui/sidebar'
import { Header } from './header'

const mobile = vi.hoisted(() => ({ value: false }))

vi.mock('@/hooks/use-mobile', () => ({
  useIsMobile: () => mobile.value,
}))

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

    expect(header?.classList.contains('border-b')).toBe(true)
    expect(header?.classList.contains('border-border')).toBe(true)
    expect(header?.classList.contains('bg-background')).toBe(true)
  })

  it('sizes the header from the shared height token', async () => {
    const screen = await renderHeader()

    const header = screen.container.querySelector<HTMLElement>(
      '[data-slot="layout-header"]'
    )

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

describe('Header sidebar-mixed-nav layout', () => {
  afterEach(() => clearCookies())

  it('renders no sidebar trigger in the header', async () => {
    setCookie('layout_type', 'sidebar-mixed-nav')
    const screen = await render(
      <LayoutProvider>
        <SidebarProvider>
          <Header />
        </SidebarProvider>
      </LayoutProvider>
    )

    expect(
      screen.container.querySelector('[data-slot="sidebar-trigger"]')
    ).toBeNull()
  })
})

describe('Header with a route that hides the sidebar', () => {
  afterEach(() => {
    mobile.value = false
    clearCookies()
  })

  it('hides the sidebar trigger button', async () => {
    const screen = await render(
      <LayoutProvider>
        <SidebarProvider>
          <Header hideSidebar />
        </SidebarProvider>
      </LayoutProvider>
    )

    expect(
      screen.container.querySelector('[data-slot="sidebar-trigger"]')
    ).toBeNull()
    expect(
      screen.container.querySelector('[data-slot="layout-header"]')
    ).not.toBeNull()
  })

  it('keeps the compact brand on mobile but drops the trigger', async () => {
    mobile.value = true
    const screen = await render(
      <LayoutProvider>
        <SidebarProvider>
          <Header hideSidebar />
        </SidebarProvider>
      </LayoutProvider>
    )

    expect(
      screen.container.querySelector('[data-slot="header-brand"]')
    ).not.toBeNull()
    expect(
      screen.container.querySelector('[data-slot="sidebar-trigger"]')
    ).toBeNull()
  })
})

describe('Header mobile layout', () => {
  afterEach(() => {
    mobile.value = false
    clearCookies()
  })

  it('renders the collapsed brand before the sidebar trigger', async () => {
    mobile.value = true
    const screen = await render(
      <LayoutProvider>
        <SidebarProvider>
          <Header />
        </SidebarProvider>
      </LayoutProvider>
    )

    const brand = screen.container.querySelector<HTMLElement>(
      '[data-slot="header-brand"]'
    )
    expect(brand).not.toBeNull()
    expect(brand?.dataset.compact).toBe('true')
    expect(brand?.textContent).not.toContain('Shadcn Admin')
    expect(brand?.classList.contains('w-10')).toBe(true)
    expect(
      screen.container.querySelector('[data-slot="sidebar-trigger"]')
    ).not.toBeNull()
  })
})
