import { clearCookies } from '@/test-utils/cookies'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { setCookie } from '@/lib/cookies'
import { isItemActive } from '@/lib/nav-active'
import { LayoutProvider } from '@/context/layout-provider'
import { NavMenuProvider } from '@/context/nav-menu-provider'
import { SidebarProvider } from '@/components/ui/sidebar'
import { NavGroup } from './nav-group'
import { type NavGroup as NavGroupProps } from './types'

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()

  return {
    ...actual,
    useLocation: (options?: {
      select?: (location: { href: string; pathname: string }) => unknown
    }) => {
      const location = { href: '/alpha/one', pathname: '/alpha/one' }
      return options?.select ? options.select(location) : location
    },
    // Navigation targets are irrelevant here; links are rendered as no-ops so
    // the accordion trigger state can be asserted without a router.
    Link: () => null,
  }
})

const navGroup: NavGroupProps = {
  title: 'Navigation',
  items: [
    {
      title: 'Alpha',
      items: [{ title: 'Alpha One', url: '/alpha/one' }],
    },
    {
      title: 'Beta',
      items: [{ title: 'Beta One', url: '/beta/one' }],
    },
    {
      title: 'Gamma',
      url: '/gamma',
    },
  ],
}

async function renderNavGroup({ open = true }: { open?: boolean } = {}) {
  return await render(
    <LayoutProvider>
      <SidebarProvider defaultOpen={open}>
        <NavGroup {...navGroup} />
      </SidebarProvider>
    </LayoutProvider>
  )
}

describe('NavGroup accordion', () => {
  beforeEach(() => {
    clearCookies()
  })

  it('expands the active submenu on mount', async () => {
    const screen = await renderNavGroup()

    await expect
      .element(screen.getByRole('button', { name: 'Alpha' }))
      .toHaveAttribute('aria-expanded', 'true')
    await expect
      .element(screen.getByRole('button', { name: 'Beta' }))
      .toHaveAttribute('aria-expanded', 'false')
  })

  it('keeps only one submenu expanded when accordion is enabled', async () => {
    const screen = await renderNavGroup()

    await userEvent.click(screen.getByRole('button', { name: 'Beta' }))

    await expect
      .element(screen.getByRole('button', { name: 'Alpha' }))
      .toHaveAttribute('aria-expanded', 'false')
    await expect
      .element(screen.getByRole('button', { name: 'Beta' }))
      .toHaveAttribute('aria-expanded', 'true')
  })

  it('allows multiple submenus when accordion is disabled', async () => {
    setCookie('layout_accordion', 'false')

    const screen = await renderNavGroup()

    await userEvent.click(screen.getByRole('button', { name: 'Beta' }))

    await expect
      .element(screen.getByRole('button', { name: 'Alpha' }))
      .toHaveAttribute('aria-expanded', 'true')
    await expect
      .element(screen.getByRole('button', { name: 'Beta' }))
      .toHaveAttribute('aria-expanded', 'true')
  })
})

describe('NavGroup accordion across groups', () => {
  const firstGroup: NavGroupProps = {
    title: 'First',
    items: [{ title: 'Alpha', items: [{ title: 'Alpha One', url: '/alpha/one' }] }],
  }
  const secondGroup: NavGroupProps = {
    title: 'Second',
    items: [{ title: 'Beta', items: [{ title: 'Beta One', url: '/beta/one' }] }],
  }

  async function renderTwoGroups() {
    return await render(
      <LayoutProvider>
        <SidebarProvider defaultOpen>
          <NavMenuProvider>
            <NavGroup {...firstGroup} />
            <NavGroup {...secondGroup} />
          </NavMenuProvider>
        </SidebarProvider>
      </LayoutProvider>
    )
  }

  beforeEach(() => {
    clearCookies()
  })

  it('keeps a single submenu expanded across groups when accordion is enabled', async () => {
    const screen = await renderTwoGroups()

    await userEvent.click(screen.getByRole('button', { name: 'Beta' }))

    await expect
      .element(screen.getByRole('button', { name: 'Alpha' }))
      .toHaveAttribute('aria-expanded', 'false')
    await expect
      .element(screen.getByRole('button', { name: 'Beta' }))
      .toHaveAttribute('aria-expanded', 'true')
  })

  it('lets every group keep a submenu open when accordion is disabled', async () => {
    setCookie('layout_accordion', 'false')
    const screen = await renderTwoGroups()

    await userEvent.click(screen.getByRole('button', { name: 'Beta' }))

    await expect
      .element(screen.getByRole('button', { name: 'Alpha' }))
      .toHaveAttribute('aria-expanded', 'true')
    await expect
      .element(screen.getByRole('button', { name: 'Beta' }))
      .toHaveAttribute('aria-expanded', 'true')
  })
})

describe('NavGroup collapsed show title', () => {
  beforeEach(() => {
    clearCookies()
  })

  it('keeps titles hidden when the preference is disabled', async () => {
    setCookie('layout_sidebar_collapsed', 'true')

    const screen = await renderNavGroup({ open: false })

    const button = screen.getByRole('button', { name: 'Alpha' }).element()
    expect(button.getAttribute('data-collapse-show-title')).toBeNull()
  })

  it('marks collapsed menu items to show their titles', async () => {
    setCookie('layout_sidebar_collapsed', 'true')
    setCookie('layout_sidebar_collapsed_show_title', 'true')

    const screen = await renderNavGroup({ open: false })

    const alpha = screen.getByRole('button', { name: 'Alpha' }).element()
    expect(alpha.getAttribute('data-collapse-show-title')).toBe('true')
    expect(getComputedStyle(alpha).flexDirection).toBe('column')
  })
})

describe('NavGroup external links and badges', () => {
  beforeEach(() => {
    clearCookies()
  })

  const externalGroup: NavGroupProps = {
    title: 'External',
    items: [
      {
        title: 'Docs',
        url: 'https://doc.vben.pro',
      },
      {
        title: 'Nested',
        items: [
          { title: 'Github', url: 'https://github.com/vbenjs/vue-vben-admin' },
        ],
      },
      {
        title: 'Promoted',
        badgeType: 'dot',
        badgeVariants: 'success',
        items: [{ title: 'Inner', url: '/inner' }],
      },
      {
        // Badges are asserted on a collapsible trigger: leaf links render
        // through the mocked router `Link`, which renders nothing here.
        title: 'Inbox',
        badge: '3',
        items: [{ title: 'All mail', url: '/inbox/all' }],
      },
    ],
  }

  async function renderExternalGroup() {
    return await render(
      <LayoutProvider>
        <SidebarProvider defaultOpen>
          <NavGroup {...externalGroup} />
        </SidebarProvider>
      </LayoutProvider>
    )
  }

  it('renders http links as anchors opening a new tab', async () => {
    await renderExternalGroup()

    const link = document.querySelector<HTMLAnchorElement>(
      'a[data-external="true"]'
    )
    expect(link).not.toBeNull()
    expect(link!.getAttribute('href')).toBe('https://doc.vben.pro')
    expect(link!.getAttribute('target')).toBe('_blank')
    expect(link!.getAttribute('rel')).toBe('noopener noreferrer')
  })

  it('never marks external links as the active route', async () => {
    await renderExternalGroup()

    const link = document.querySelector<HTMLAnchorElement>(
      'a[data-external="true"]'
    )
    expect(link!.getAttribute('data-active')).not.toBe('true')
  })

  it('ignores external links when resolving the active menu item', () => {
    expect(
      isItemActive('https://doc.vben.pro', {
        title: 'Docs',
        url: 'https://doc.vben.pro',
      })
    ).toBe(false)
    expect(
      isItemActive('/demos/ant-design', {
        title: 'Ant Design Vue',
        url: '/demos/ant-design',
      })
    ).toBe(true)
  })

  it('renders dot badges with the configured variant colour', async () => {
    await renderExternalGroup()

    const dot = document.querySelector<HTMLElement>('[data-badge-type="dot"]')
    expect(dot).not.toBeNull()
    // vben's `success` variant maps to `bg-green-500`.
    expect(dot!.querySelector('.bg-green-500')).not.toBeNull()
  })

  it('renders textual badges with the default grey variant', async () => {
    const screen = await renderExternalGroup()

    const badge = screen.getByText('3').element()
    expect(badge.getAttribute('data-badge-type')).toBe('text')
    expect(badge.getAttribute('data-badge-variant')).toBe('default')
    expect(getComputedStyle(badge).fontSize).toBe('10px')
  })
})

describe('NavGroup navigation style', () => {
  beforeEach(() => {
    clearCookies()
  })

  it('uses rounded menu items by default', async () => {
    const screen = await renderNavGroup()

    expect(
      document.querySelector('[data-navigation-style="rounded"]')
    ).not.toBeNull()

    const button = screen.getByRole('button', { name: 'Alpha' }).element()
    expect(getComputedStyle(button).borderRadius).not.toBe('0px')
  })

  it('renders plain menu items edge-to-edge without rounded corners', async () => {
    setCookie('layout_navigation_style', 'plain')

    const screen = await renderNavGroup()

    const group = document.querySelector<HTMLElement>(
      '[data-navigation-style="plain"]'
    )
    expect(group).not.toBeNull()
    expect(getComputedStyle(group!).paddingLeft).toBe('0px')

    const button = screen.getByRole('button', { name: 'Alpha' }).element()
    expect(getComputedStyle(button).borderRadius).toBe('0px')
  })
})
