import { act } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { useTabbarStore } from '@/stores/tabbar-store'
import { AuthenticatedLayout } from './authenticated-layout'

/**
 * vben renders the header and the tabbar once in `BasicLayout`, outside the
 * router view. The pages must not render their own copy, otherwise navigating
 * remounts the header (losing widget state) and duplicates the chrome.
 */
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
  Header: ({ children }: { children?: React.ReactNode }) => (
    <div data-testid='layout-header'>{children}</div>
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

// The keep-alive host falls back to the router outlet for pages outside the
// registry, which is what these shell-order tests exercise.
vi.mock('@/lib/tab-pages', () => ({
  TAB_KEEP_ALIVE_PAGES: {},
  TAB_KEEP_ALIVE_ENABLED: true,
}))

describe('AuthenticatedLayout', () => {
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

    // The chrome comes before the router view, matching vben's layout order.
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

  /**
   * vben's tabbar refresh sets `renderRouteView` to false for one tick, which
   * re-creates only the router view: the header, the tabbar and the embedded
   * pages stay mounted.
   */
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
})
