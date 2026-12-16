import { clearCookies } from '@/test-utils/cookies'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { useMixedNavStore } from '@/stores/mixed-nav-store'
import {
  DEFAULT_THEME_PREFERENCES,
  useThemePreferenceStore,
} from '@/stores/theme-preference-store'
import { setCookie } from '@/lib/cookies'
import { LayoutProvider } from '@/context/layout-provider'
import { SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from './app-sidebar'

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

async function renderSidebar() {
  return await render(
    <LayoutProvider>
      <SidebarProvider>
        <AppSidebar />
      </SidebarProvider>
    </LayoutProvider>
  )
}

describe('AppSidebar two column layout', () => {
  beforeEach(() => {
    clearCookies()
    router.push.mockReset()
  })
  afterEach(() => clearCookies())

  it('does not render the root-menu rail for the default sidebar layout', async () => {
    const screen = await renderSidebar()

    expect(
      screen.container.querySelector('[data-slot="mixed-nav-rail"]')
    ).toBeNull()
  })

  it('renders the root-menu rail and the selected submenu for the two column layout', async () => {
    setCookie('layout_type', 'sidebar-mixed-nav')
    const screen = await renderSidebar()

    expect(
      screen.container.querySelector('[data-slot="mixed-nav-rail"]')
    ).not.toBeNull()
    expect(screen.container.textContent).toContain('General')
    expect(screen.container.textContent).toContain('Pages')
    expect(screen.container.textContent).toContain('Dashboard')
    expect(screen.container.textContent).not.toContain('Unauthorized')
  })

  it('switches the submenu column when another root menu is selected', async () => {
    setCookie('layout_type', 'sidebar-mixed-nav')
    const screen = await renderSidebar()

    await userEvent.click(screen.getByRole('button', { name: 'Pages' }))

    await vi.waitFor(() =>
      expect(screen.container.textContent).toContain('Errors')
    )
  })
})

describe('AppSidebar header mixed layout', () => {
  beforeEach(() => {
    clearCookies()
    router.push.mockReset()
    useMixedNavStore.getState().reset()
  })
  afterEach(() => clearCookies())

  it('renders the selected root menus in the rail', async () => {
    setCookie('layout_type', 'header-mixed-nav')
    const screen = await renderSidebar()

    expect(
      screen.container.querySelector('[data-slot="mixed-nav-rail"]')
    ).not.toBeNull()
    expect(screen.container.textContent).toContain('Dashboard')
    expect(screen.container.textContent).toContain('Tasks')
    expect(screen.container.textContent).not.toContain('General')
  })

  it('shows the selected menu children in the submenu column', async () => {
    setCookie('layout_type', 'header-mixed-nav')
    const screen = await renderSidebar()

    expect(
      screen.container.querySelector('[data-slot="mixed-nav-panel"]')
    ).toBeNull()

    await userEvent.click(
      screen.getByRole('button', { name: 'Secured by Clerk' })
    )

    await vi.waitFor(() =>
      expect(screen.container.textContent).toContain('User Management')
    )
    expect(router.push).not.toHaveBeenCalled()
  })
})

describe('AppSidebar two column semi dark columns', () => {
  beforeEach(() => {
    clearCookies()
    useMixedNavStore.getState().reset()
    useThemePreferenceStore.setState({ ...DEFAULT_THEME_PREFERENCES })
  })
  afterEach(() => {
    clearCookies()
    useThemePreferenceStore.setState({ ...DEFAULT_THEME_PREFERENCES })
  })

  it('keeps the submenu column light when only the sidebar is semi dark', async () => {
    setCookie('layout_type', 'sidebar-mixed-nav')
    useThemePreferenceStore.setState({ semiDarkSidebar: true })

    const screen = await renderSidebar()

    const rail = screen.container.querySelector('[data-slot="mixed-nav-rail"]')
    const panel = screen.container.querySelector(
      '[data-slot="mixed-nav-panel"]'
    )
    expect(rail?.className).toContain('dark')
    expect(panel).not.toBeNull()
    expect(panel?.className).not.toContain('dark')
  })

  it('applies the dark palette to the submenu column when enabled', async () => {
    setCookie('layout_type', 'sidebar-mixed-nav')
    useThemePreferenceStore.setState({
      semiDarkSidebar: true,
      semiDarkSidebarSub: true,
    })

    const screen = await renderSidebar()

    expect(
      screen.container.querySelector('[data-slot="mixed-nav-panel"]')?.className
    ).toContain('dark')
  })
})

describe('AppSidebar mixed layout split preference', () => {
  beforeEach(() => {
    clearCookies()
    router.push.mockReset()
    useMixedNavStore.getState().reset()
  })
  afterEach(() => clearCookies())

  it('only renders the selected group while the menu is split', async () => {
    setCookie('layout_type', 'mixed-nav')
    const screen = await renderSidebar()

    expect(screen.container.textContent).toContain('Dashboard')
    expect(screen.container.textContent).not.toContain('Pages')
  })

  it('renders the full navigation tree when navigation.split is disabled', async () => {
    setCookie('layout_type', 'mixed-nav')
    setCookie('layout_navigation_split', 'false')
    const screen = await renderSidebar()

    expect(screen.container.textContent).toContain('Dashboard')
    expect(screen.container.textContent).toContain('Pages')
    expect(screen.container.textContent).toContain('Other')
  })
})

describe('AppSidebar header sidebar layout', () => {
  beforeEach(() => clearCookies())
  afterEach(() => clearCookies())

  it('renders the full menu without the sidebar logo area', async () => {
    setCookie('layout_type', 'header-sidebar-nav')
    const screen = await renderSidebar()

    expect(screen.container.textContent).toContain('Dashboard')
    expect(screen.container.textContent).toContain('Pages')
    expect(screen.container.textContent).not.toContain('Shadcn Admin')
  })

  it('renders the sidebar below the header without a logo for mixed-nav', async () => {
    setCookie('layout_type', 'mixed-nav')
    const screen = await renderSidebar()

    expect(
      screen.container.querySelector('[data-slot="sidebar-logo"]')
    ).toBeNull()
    expect(screen.container.textContent).toContain('Dashboard')
  })
})

describe('AppSidebar logo', () => {
  beforeEach(() => clearCookies())
  afterEach(() => clearCookies())

  it('renders the vben-style single-line logo with no dropdown chevron', async () => {
    const screen = await renderSidebar()

    const logo = screen.container.querySelector(
      '[data-slot="sidebar-logo"]'
    ) as HTMLElement | null
    expect(logo).not.toBeNull()
    const title = logo?.querySelector('span')
    expect(title?.textContent).toBe('Shadcn Admin')
    expect(title?.classList.contains('text-lg')).toBe(true)
    expect(title?.classList.contains('font-semibold')).toBe(true)
    const icon = logo?.querySelector('svg')
    expect(icon?.classList.contains('size-8')).toBe(true)
  })

  it('keeps the two-column panel logo and drops the rail one to icon-only', async () => {
    setCookie('layout_type', 'sidebar-mixed-nav')
    const screen = await renderSidebar()

    const railIcon = screen.container.querySelector(
      '[data-slot="mixed-nav-rail"] svg.size-8'
    )
    expect(railIcon).not.toBeNull()
    const panelLogo = screen.container.querySelector(
      '[data-slot="mixed-nav-panel"] [data-slot="sidebar-logo"]'
    )
    expect(panelLogo?.textContent).toContain('Shadcn Admin')
  })
})
