import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { useAppPreferenceStore } from '@/stores/app-preference-store'
import { useTabbarStore } from '@/stores/tabbar-store'
import { AuthenticatedLayout } from './authenticated-layout'

const hideSidebar = vi.hoisted(() => ({ value: false }))

vi.mock('@/hooks/use-hide-sidebar', () => ({
  useHideSidebar: () => hideSidebar.value,
}))

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  const location = {
    pathname: '/',
    href: '/',
    search: {},
    searchStr: '',
    state: {},
    key: 'default',
  }

  return {
    ...actual,
    Outlet: () => <div data-testid='routed-page' />,
    useLocation: (options?: {
      select?: (value: typeof location) => unknown
    }) => (options?.select ? options.select(location) : location),
    useNavigate: () => vi.fn(),
    useRouter: () => ({ history: { push: vi.fn(), location } }),
  }
})

vi.mock('@/components/breadcrumb', () => ({
  Breadcrumb: () => <div data-testid='breadcrumb' />,
}))

vi.mock('@/components/layout/header', () => ({
  Header: ({
    children,
    hideSidebar: headerHideSidebar,
  }: {
    children?: React.ReactNode
    hideSidebar?: boolean
  }) => (
    <div
      data-testid='layout-header'
      data-hide-sidebar={headerHideSidebar ? 'true' : undefined}
    >
      {children}
    </div>
  ),
}))

vi.mock('@/components/layout/header-widgets', () => ({
  HeaderWidgets: () => <div data-testid='header-widgets' />,
}))

vi.mock('@/components/layout/tabbar', () => ({
  Tabbar: () => <div data-testid='layout-tabbar' />,
}))

vi.mock('@/components/layout/app-sidebar', () => ({
  AppSidebar: () => <div data-testid='app-sidebar' />,
}))

vi.mock('@/components/layout/footer', () => ({ Footer: () => null }))
vi.mock('@/components/config-drawer', () => ({ ConfigDrawer: () => null }))
vi.mock('@/components/content-spinner', () => ({ ContentSpinner: () => null }))
vi.mock('@/components/lock-screen', () => ({ LockScreen: () => null }))
vi.mock('@/components/watermark', () => ({ Watermark: () => null }))
vi.mock('@/components/back-top', () => ({ BackTop: () => null }))
vi.mock('@/components/check-updates', () => ({ CheckUpdates: () => null }))
vi.mock('@/components/global-shortcuts', () => ({
  GlobalShortcuts: () => null,
}))
vi.mock('@/features/iframe', () => ({ IframeRouterView: () => null }))

vi.mock('@/lib/tab-pages', () => ({
  TAB_KEEP_ALIVE_PAGES: {},
  TAB_KEEP_ALIVE_ENABLED: true,
}))

describe('AuthenticatedLayout', () => {
  afterEach(() => {
    hideSidebar.value = false
    useAppPreferenceStore.setState({ zIndex: 200 })
  })

  it('renders the header and tabbar chrome around the routed page', async () => {
    await render(<AuthenticatedLayout />)

    const header = document.querySelector<HTMLElement>(
      '[data-testid="layout-header"]'
    )
    const tabbar = document.querySelector<HTMLElement>(
      '[data-testid="layout-tabbar"]'
    )
    const page = document.querySelector<HTMLElement>(
      '[data-testid="routed-page"]'
    )

    expect(header).not.toBeNull()
    expect(tabbar).not.toBeNull()
    expect(page).not.toBeNull()

    expect(
      header!.compareDocumentPosition(tabbar!) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    expect(
      tabbar!.compareDocumentPosition(page!) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
  })

  it('renders the breadcrumb inside the header', async () => {
    await render(<AuthenticatedLayout />)

    expect(
      document.querySelector(
        '[data-testid="layout-header"] [data-testid="breadcrumb"]'
      )
    ).not.toBeNull()
    expect(
      document.querySelector(
        '[data-testid="layout-header"] [data-testid="header-widgets"]'
      )
    ).not.toBeNull()
  })

  it('re-creates only the routed page when the tabbar refreshes', async () => {
    useTabbarStore.setState({ refreshToken: 0 })
    await render(<AuthenticatedLayout />)

    const header = document.querySelector('[data-testid="layout-header"]')
    const tabbar = document.querySelector('[data-testid="layout-tabbar"]')
    const page = document.querySelector('[data-testid="routed-page"]')

    expect(header).not.toBeNull()
    expect(page).not.toBeNull()

    await act(async () => {
      useTabbarStore.getState().refresh()
    })

    await expect
      .poll(() => document.querySelector('[data-testid="routed-page"]'))
      .not.toBe(page)

    expect(document.querySelector('[data-testid="layout-header"]')).toBe(header)
    expect(document.querySelector('[data-testid="layout-tabbar"]')).toBe(tabbar)
  })

  it('drops the sidebar when the route declares hideSidebar and keeps the rest of the chrome', async () => {
    hideSidebar.value = true
    await render(<AuthenticatedLayout />)

    expect(document.querySelector('[data-testid="app-sidebar"]')).toBeNull()
    expect(
      document
        .querySelector('[data-testid="layout-header"]')
        ?.getAttribute('data-hide-sidebar')
    ).toBe('true')
    expect(
      document.querySelector('[data-testid="layout-tabbar"]')
    ).not.toBeNull()
    expect(document.querySelector('[data-testid="routed-page"]')).not.toBeNull()
  })

  it('applies the app z-index preference to the layout layers', async () => {
    useAppPreferenceStore.setState({ zIndex: 250 })
    await render(<AuthenticatedLayout />)

    const style = document.documentElement.style
    expect(style.getPropertyValue('--app-z-index')).toBe('250')
    expect(style.getPropertyValue('--app-header-z-index')).toBe('250')
    expect(style.getPropertyValue('--app-sidebar-z-index')).toBe('251')
    expect(style.getPropertyValue('--app-footer-z-index')).toBe('250')
    expect(style.getPropertyValue('--app-mask-z-index')).toBe('250')
    expect(style.getPropertyValue('--app-popup-z-index')).toBe('1050')
  })
})
