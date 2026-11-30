import { clearCookies } from '@/test-utils/cookies'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import {
  DEFAULT_HEADER_PREFERENCES,
  useHeaderPreferenceStore,
} from '@/stores/header-preference-store'
import { setCookie } from '@/lib/cookies'
import { LayoutProvider } from '@/context/layout-provider'
import { SidebarProvider } from '@/components/ui/sidebar'
import { Header } from './header'

const router = vi.hoisted(() => ({
  push: vi.fn(),
}))

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()

  return {
    ...actual,
    useLocation: (options?: {
      select?: (location: { href: string; pathname: string }) => unknown
    }) => {
      const location = { href: '/', pathname: '/' }
      return options?.select ? options.select(location) : location
    },
    useRouter: () => ({ history: { push: router.push } }),
    Link: ({ to, children }: { to?: string; children?: React.ReactNode }) => (
      <a href={to}>{children}</a>
    ),
  }
})

async function renderHeader() {
  return await render(
    <LayoutProvider>
      <SidebarProvider>
        <Header />
      </SidebarProvider>
    </LayoutProvider>
  )
}

describe('Header layout modes', () => {
  beforeEach(() => {
    clearCookies()
    localStorage.removeItem('header-preference-storage')
    useHeaderPreferenceStore.setState({ ...DEFAULT_HEADER_PREFERENCES })
    router.push.mockReset()
  })
  afterEach(() => clearCookies())

  it('renders the sidebar trigger for the default sidebar layout', async () => {
    const screen = await renderHeader()

    expect(
      screen.container.querySelector('[data-slot="sidebar-trigger"]')
    ).not.toBeNull()
    expect(screen.container.textContent).not.toContain('General')
  })

  it('renders the horizontal menu and hides the sidebar trigger for header-nav', async () => {
    setCookie('layout_type', 'header-nav')

    const screen = await renderHeader()

    expect(
      screen.container.querySelector('[data-slot="sidebar-trigger"]')
    ).toBeNull()
    // vben renders the logo in a header cell that reserves the sidebar width,
    // outside the horizontal menu.
    const brand = screen.container.querySelector('[data-slot="header-brand"]')
    expect(brand).not.toBeNull()
    expect(brand?.textContent).toContain('Shadcn Admin')
    expect(brand?.closest('nav')).toBeNull()
    // The sidebar navigation groups become the horizontal menu roots.
    expect(screen.container.textContent).toContain('General')
    expect(screen.container.textContent).toContain('Pages')
    expect(screen.container.textContent).toContain('Other')
  })

  it('renders the root menus only for mixed-nav', async () => {
    setCookie('layout_type', 'mixed-nav')

    const screen = await renderHeader()

    expect(
      screen.container.querySelector('[data-slot="sidebar-trigger"]')
    ).toBeNull()
    expect(screen.container.textContent).toContain('General')
    expect(screen.container.textContent).toContain('Pages')
    expect(screen.container.textContent).toContain('Other')
  })

  // vben's `mixed-nav` renders the logo in a full-width header, in a brand
  // cell above the sidebar (`showHeaderLogo`), instead of inside the menu.
  it('renders the header brand cell for mixed-nav and no in-menu brand', async () => {
    setCookie('layout_type', 'mixed-nav')

    const screen = await renderHeader()

    const header = screen.container.querySelector<HTMLElement>(
      '[data-slot="layout-header"]'
    )
    expect(header?.classList.contains('fixed')).toBe(true)

    const brand = screen.container.querySelector('[data-slot="header-brand"]')
    expect(brand).not.toBeNull()
    expect(brand?.textContent).toContain('Shadcn Admin')
    expect(
      screen.container.querySelector('nav')?.textContent
    ).not.toContain('Shadcn Admin')
  })

  it('falls back to dropdown menus for mixed-nav when navigation.split is disabled', async () => {
    setCookie('layout_type', 'mixed-nav')
    setCookie('layout_navigation_split', 'false')

    const screen = await renderHeader()

    expect(
      screen.container.querySelectorAll('[data-slot="dropdown-menu-trigger"]')
    ).not.toHaveLength(0)
  })

  it('renders the root menus only for header-mixed-nav and keeps the brand in the sidebar', async () => {
    setCookie('layout_type', 'header-mixed-nav')

    const screen = await renderHeader()

    expect(
      screen.container.querySelector('[data-slot="sidebar-trigger"]')
    ).not.toBeNull()
    expect(screen.container.textContent).toContain('General')
    expect(screen.container.textContent).toContain('Pages')
    expect(screen.container.textContent).toContain('Other')
    // The logo lives in the two-column sidebar, not in this header.
    expect(screen.container.textContent).not.toContain('Shadcn Admin')
  })

  it('hides the header for full-content', async () => {
    setCookie('layout_type', 'full-content')

    const screen = await renderHeader()

    expect(
      screen.container.querySelector('[data-slot="layout-header"]')
    ).toBeNull()
  })

  it('aligns the horizontal menu using the header menuAlign preference', async () => {
    setCookie('layout_type', 'header-nav')
    useHeaderPreferenceStore.getState().setMenuAlign('center')

    const screen = await renderHeader()

    const nav = screen.container.querySelector('nav[data-menu-align]')
    expect(nav?.getAttribute('data-menu-align')).toBe('center')
    expect(nav?.classList.contains('justify-center')).toBe(true)
  })

  it('keeps the sidebar group selection without navigating by default', async () => {
    setCookie('layout_type', 'mixed-nav')

    const screen = await renderHeader()

    await userEvent.click(screen.getByRole('button', { name: 'Pages' }))

    expect(router.push).not.toHaveBeenCalled()
  })

  it('opens a group default route when autoActivateChild is enabled', async () => {
    setCookie('layout_type', 'mixed-nav')
    setCookie('layout_sidebar_auto_activate_child', 'true')

    const screen = await renderHeader()

    await userEvent.click(screen.getByRole('button', { name: 'Pages' }))

    // The first navigable route of the "Pages" group is the sign-in page.
    expect(router.push).toHaveBeenCalledWith('/sign-in')
  })
})
