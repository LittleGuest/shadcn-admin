import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render } from 'vitest-browser-react'
import { TabKeepAliveView } from './tab-keep-alive'
import { HOME_TAB, useTabbarStore } from '@/stores/tabbar-store'

const location = {
  pathname: '/users',
  href: '/users',
  search: {} as Record<string, unknown>,
}

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('@tanstack/react-router')>()

  return {
    ...actual,
    Outlet: () => <div data-testid='routed-page' />,
    useLocation: () => location,
    useNavigate: () => vi.fn(),
  }
})

vi.mock('@/lib/tab-pages', async () => {
  const { useState } = await import('react')
  const { useTabPageSearch } = await import('@/context/tab-page-context')

  function FakePage() {
    const [count, setCount] = useState(0)
    const search = useTabPageSearch<{ page?: number }>()
    return (
      <div data-testid='fake-page'>
        <button onClick={() => setCount((value) => value + 1)}>
          count:{count}
        </button>
        <span data-testid='page-search'>{JSON.stringify(search)}</span>
      </div>
    )
  }

  return {
    TAB_KEEP_ALIVE_PAGES: { '/users': FakePage },
    TAB_KEEP_ALIVE_ENABLED: true,
  }
})

function openUsersTab() {
  useTabbarStore.setState({
    tabs: [HOME_TAB, { key: '/users', path: '/users' }],
    refreshToken: 0,
  })
}

describe('TabKeepAliveView', () => {
  beforeEach(() => {
    location.pathname = '/users'
    location.href = '/users'
    location.search = {}
    openUsersTab()
  })

  it('renders the cached page for the active route and suppresses the outlet', async () => {
    const screen = await render(
      <TabKeepAliveView>
        <div data-testid='routed-page' />
      </TabKeepAliveView>
    )

    const wrapper = document.querySelector<HTMLElement>(
      '[data-slot="tab-keep-alive-page"][data-tab-path="/users"]'
    )
    expect(wrapper).not.toBeNull()
    expect(wrapper!.className).toContain('contents')
    expect(document.querySelector('[data-testid="fake-page"]')).not.toBeNull()
    expect(document.querySelector('[data-testid="routed-page"]')).toBeNull()

    screen.unmount()
  })

  it('syncs the search snapshot while the page is active', async () => {
    const screen = await render(
      <TabKeepAliveView>
        <div data-testid='routed-page' />
      </TabKeepAliveView>
    )

    expect(
      document.querySelector('[data-testid="page-search"]')!.textContent
    ).toBe('{}')

    location.search = { page: 2 }
    await screen.rerender(
      <TabKeepAliveView>
        <div data-testid='routed-page' />
      </TabKeepAliveView>
    )

    expect(
      document.querySelector('[data-testid="page-search"]')!.textContent
    ).toBe('{"page":2}')

    screen.unmount()
  })

  it('keeps page state while hidden and restores it on return', async () => {
    const screen = await render(
      <TabKeepAliveView>
        <div data-testid='routed-page' />
      </TabKeepAliveView>
    )

    const button = document.querySelector<HTMLButtonElement>(
      '[data-testid="fake-page"] button'
    )!
    button.click()
    await expect
      .poll(() => button.textContent)
      .toContain('count:1')

    location.pathname = '/settings'
    location.href = '/settings'
    location.search = {}
    await screen.rerender(
      <TabKeepAliveView>
        <div data-testid='routed-page' />
      </TabKeepAliveView>
    )

    const hiddenWrapper = document.querySelector<HTMLElement>(
      '[data-slot="tab-keep-alive-page"][data-tab-path="/users"]'
    )
    expect(hiddenWrapper!.className).toContain('hidden')
    expect(document.querySelector('[data-testid="routed-page"]')).not.toBeNull()

    location.pathname = '/users'
    location.href = '/users?page=3'
    location.search = { page: 3 }
    await screen.rerender(
      <TabKeepAliveView>
        <div data-testid='routed-page' />
      </TabKeepAliveView>
    )

    expect(
      document.querySelector(
        '[data-slot="tab-keep-alive-page"][data-tab-path="/users"]'
      )!.className
    ).toContain('contents')
    expect(
      document.querySelector('[data-testid="page-search"]')!.textContent
    ).toBe('{"page":3}')
    expect(
      document.querySelector('[data-testid="fake-page"] button')!.textContent
    ).toContain('count:1')

    screen.unmount()
  })
})
