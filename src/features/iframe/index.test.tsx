import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { useTabbarStore } from '@/stores/tabbar-store'
import { IframeRouterView } from './index'

const router = vi.hoisted(() => ({
  pathname: '/vben-admin/document',
}))

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()

  return {
    ...actual,
    useLocation: () => ({
      pathname: router.pathname,
      href: router.pathname,
    }),
  }
})

const IFRAME_TAB = {
  key: '/vben-admin/document',
  path: '/vben-admin/document',
  titleKey: 'nav.items.vbenDocument',
  iframeSrc: 'about:blank',
}

describe('IframeRouterView', () => {
  beforeEach(() => {
    router.pathname = '/vben-admin/document'
    useTabbarStore.setState({
      tabs: [IFRAME_TAB],
      visitHistory: [],
      contentMaximized: false,
      refreshToken: 0,
    })
  })

  it('renders one frame for every open embedded tab', async () => {
    const screen = await render(<IframeRouterView />)
    const frame = screen.getByTitle('Document')

    await expect.element(frame).toBeInTheDocument()
    expect(frame.element().getAttribute('src')).toBe('about:blank')
    expect(
      document
        .querySelector('[data-slot="iframe-view"]')
        ?.getAttribute('data-state')
    ).toBe('active')
  })

  it('keeps frames mounted but hidden on other routes', async () => {
    const screen = await render(<IframeRouterView />)
    const frame = screen.getByTitle('Document')

    router.pathname = '/tasks'
    // The store update forces a render with the new (mocked) location.
    useTabbarStore.setState((state) => ({ tabs: [...state.tabs] }))

    await expect.element(screen.getByTitle('Document')).not.toBeVisible()
    expect(frame.element().isConnected).toBe(true)
    expect(
      document
        .querySelector('[data-slot="iframe-view"]')
        ?.getAttribute('data-state')
    ).toBe('inactive')
  })

  it('renders nothing when no embedded tab is open', async () => {
    useTabbarStore.setState({
      tabs: [{ key: '/tasks', path: '/tasks' }],
      visitHistory: [],
      contentMaximized: false,
      refreshToken: 0,
    })

    await render(<IframeRouterView />)

    expect(document.querySelector('[data-slot="iframe-view"]')).toBeNull()
  })
})
