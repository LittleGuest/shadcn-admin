import { type ReactNode } from 'react'
import { clearCookies } from '@/test-utils/cookies'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import {
  DEFAULT_BREADCRUMB_PREFERENCES,
  useBreadcrumbStore,
} from '@/stores/breadcrumb-store'
import { setCookie } from '@/lib/cookies'
import { LayoutProvider } from '@/context/layout-provider'
import { Breadcrumb } from './breadcrumb'

const location = vi.hoisted(() => ({ pathname: '/settings/account' }))

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    useLocation: () => ({ pathname: location.pathname }),
    Link: ({ to, children, ...props }: { to: string; children: ReactNode }) => (
      <a href={to} {...props}>
        {children}
      </a>
    ),
  }
})

describe('Breadcrumb', () => {
  beforeEach(() => {
    localStorage.removeItem('breadcrumb-preference-storage')
    useBreadcrumbStore.setState({ ...DEFAULT_BREADCRUMB_PREFERENCES })
  })

  it('renders the navigation trail and marks the current page', async () => {
    location.pathname = '/settings/account'

    const screen = await render(<Breadcrumb />)

    await expect.element(screen.getByText('Settings')).toBeInTheDocument()
    await expect
      .element(screen.getByText('Account'))
      .toHaveAttribute('aria-current', 'page')
  })

  it('links parent crumbs to their routes', async () => {
    location.pathname = '/settings/account'

    const screen = await render(<Breadcrumb />)

    await expect
      .element(screen.getByRole('link', { name: /^settings$/i }))
      .toHaveAttribute('href', '/settings')
  })

  it('renders nothing when the current path is not in the navigation', async () => {
    location.pathname = '/not-in-navigation'

    const screen = await render(<Breadcrumb />)

    await expect.element(screen.getByRole('navigation')).not.toBeInTheDocument()
  })

  it('skips a level marked hideInBreadcrumb', async () => {
    location.pathname = '/settings/display'

    const screen = await render(<Breadcrumb />)

    await expect.element(screen.getByText('Settings')).toBeInTheDocument()
    await expect.element(screen.getByText('Display')).not.toBeInTheDocument()
  })

  it('skips a parent marked hideChildrenInMenu', async () => {
    location.pathname = '/clerk/sign-in'

    const screen = await render(<Breadcrumb />)

    // The parent menu is skipped, the matched child is still shown.
    await expect.element(screen.getByRole('navigation')).toBeInTheDocument()
    await expect.element(screen.getByText('Sign in')).toBeInTheDocument()
    await expect
      .element(screen.getByText('Secured by Clerk'))
      .not.toBeInTheDocument()
  })

  it('renders nothing when the breadcrumb is disabled', async () => {
    location.pathname = '/settings/account'
    useBreadcrumbStore.setState({ enabled: false })

    const screen = await render(<Breadcrumb />)

    await expect.element(screen.getByRole('navigation')).not.toBeInTheDocument()
  })

  it('prepends a home link when enabled', async () => {
    location.pathname = '/settings/account'
    useBreadcrumbStore.setState({ showHome: true })

    const screen = await render(<Breadcrumb />)

    await expect
      .element(screen.getByRole('link', { name: /^home$/i }))
      .toHaveAttribute('href', '/')
    await expect.element(screen.getByText('Settings')).toBeInTheDocument()
  })

  it('hides the trail when it only has one level and hideOnlyOne is set', async () => {
    location.pathname = '/about'
    useBreadcrumbStore.setState({ hideOnlyOne: true })

    const screen = await render(<Breadcrumb />)

    await expect.element(screen.getByRole('navigation')).not.toBeInTheDocument()
  })

  it('applies the background style to the crumbs', async () => {
    location.pathname = '/settings/account'
    useBreadcrumbStore.setState({ styleType: 'background' })

    const screen = await render(<Breadcrumb />)

    await expect.element(screen.getByText('Settings')).toBeInTheDocument()
    expect(document.querySelector('li > span.bg-accent')).not.toBeNull()
  })
})

// vben only renders the breadcrumb slot when the header does not hold the
// horizontal menu (`v-if="!showHeaderNav"` in `basic/layout.vue`).
describe('Breadcrumb with a header menu', () => {
  beforeEach(() => {
    localStorage.removeItem('breadcrumb-preference-storage')
    useBreadcrumbStore.setState({ ...DEFAULT_BREADCRUMB_PREFERENCES })
    location.pathname = '/settings/account'
  })

  afterEach(() => clearCookies())

  for (const layout of [
    'header-nav',
    'mixed-nav',
    'header-mixed-nav',
  ] as const) {
    it(`renders nothing for ${layout}`, async () => {
      setCookie('layout_type', layout)

      const screen = await render(
        <LayoutProvider>
          <Breadcrumb />
        </LayoutProvider>
      )

      expect(screen.container.querySelector('nav')).toBeNull()
    })
  }

  it('keeps the trail for layouts without a header menu', async () => {
    setCookie('layout_type', 'sidebar-nav')

    const screen = await render(
      <LayoutProvider>
        <Breadcrumb />
      </LayoutProvider>
    )

    await expect.element(screen.getByText('Settings')).toBeInTheDocument()
  })
})
