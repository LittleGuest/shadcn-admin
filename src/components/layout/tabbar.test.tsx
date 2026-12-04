import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import {
  DEFAULT_TABBAR_PREFERENCES,
  useTabbarPreferenceStore,
} from '@/stores/tabbar-preference-store'
import { HOME_TAB, useTabbarStore } from '@/stores/tabbar-store'
import { Tabbar } from './tabbar'

const router = vi.hoisted(() => ({
  location: { href: '/tasks', pathname: '/tasks' },
  push: vi.fn(),
  invalidate: vi.fn(() => Promise.resolve()),
}))

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()

  return {
    ...actual,
    useLocation: () => router.location,
    useRouter: () => ({
      history: { push: router.push },
      invalidate: router.invalidate,
    }),
  }
})

/** Long enough titles so the tab strip overflows the 1280px test viewport. */
const OVERFLOWING_TABS = Array.from({ length: 20 }, (_, index) => {
  const path = `/scrollable-tab-item-with-a-long-title-${index}`
  return { key: path, path }
})

function renderOverflowingTabbar() {
  router.location = {
    href: OVERFLOWING_TABS[0].key,
    pathname: OVERFLOWING_TABS[0].key,
  }
  useTabbarStore.setState({
    tabs: [...OVERFLOWING_TABS],
    visitHistory: [],
    contentMaximized: false,
    refreshToken: 0,
  })

  return render(<Tabbar />)
}

describe('Tabbar', () => {
  beforeEach(() => {
    useTabbarStore.setState({
      tabs: [HOME_TAB],
      visitHistory: [],
      contentMaximized: false,
      refreshToken: 0,
    })
    useTabbarPreferenceStore.setState({ ...DEFAULT_TABBAR_PREFERENCES })
    router.location = { href: '/tasks', pathname: '/tasks' }
    router.push.mockReset()
    router.invalidate.mockReset()
  })

  it('adds the current route as a tab and navigates on click', async () => {
    const screen = await render(<Tabbar />)

    await expect
      .element(screen.getByRole('tab', { name: /^dashboard$/i }))
      .toBeInTheDocument()
    await expect
      .element(screen.getByRole('tab', { name: /^tasks$/i }))
      .toHaveAttribute('aria-selected', 'true')

    // Tabs render the icon resolved from the sidebar navigation tree.
    expect(
      screen
        .getByRole('tab', { name: /^tasks$/i })
        .element()
        .querySelector('svg')
    ).not.toBeNull()

    await userEvent.click(screen.getByRole('tab', { name: /^dashboard$/i }))
    expect(router.push).toHaveBeenCalledWith('/')
  })

  it('closes a tab and navigates to the neighbour', async () => {
    const screen = await render(<Tabbar />)

    await expect
      .element(screen.getByRole('tab', { name: /^tasks$/i }))
      .toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('button', { name: /^close tasks tab$/i })
    )

    // Closing the active tab falls back to the neighbouring affix tab.
    expect(router.push).toHaveBeenCalledWith('/analytics')
    await expect
      .element(screen.getByRole('tab', { name: /^tasks$/i }))
      .not.toBeInTheDocument()
  })

  it('renders the affix analytics tab without a close button', async () => {
    const screen = await render(<Tabbar />)

    await expect
      .element(screen.getByRole('tab', { name: /^analytics$/i }))
      .toBeInTheDocument()
    expect(
      screen.container.querySelector('button[aria-label="Close analytics tab"]')
    ).toBeNull()
  })

  it('refreshes the page content and toggles content maximize', async () => {
    const screen = await render(<Tabbar />)

    await userEvent.click(screen.getByRole('button', { name: /^refresh$/i }))
    expect(useTabbarStore.getState().refreshToken).toBe(1)
    expect(router.invalidate).toHaveBeenCalled()

    await userEvent.click(
      screen.getByRole('button', { name: /^maximize content$/i })
    )
    expect(useTabbarStore.getState().contentMaximized).toBe(true)

    await userEvent.click(
      screen.getByRole('button', { name: /^restore content$/i })
    )
    expect(useTabbarStore.getState().contentMaximized).toBe(false)
  })

  it('renders nothing when the tabbar is disabled', async () => {
    useTabbarPreferenceStore.setState({ enabled: false })

    const screen = await render(<Tabbar />)

    expect(screen.container.querySelector('[data-slot="tabbar"]')).toBeNull()
  })

  it('hides optional controls according to preferences', async () => {
    useTabbarPreferenceStore.setState({
      showIcon: false,
      showMore: false,
      showMaximize: false,
    })

    const screen = await render(<Tabbar />)

    expect(
      screen
        .getByRole('tab', { name: /^tasks$/i })
        .element()
        .querySelector('svg')
    ).toBeNull()
    expect(
      screen.getByRole('button', { name: /^more tab actions$/i }).query()
    ).toBeNull()
    expect(
      screen.getByRole('button', { name: /^maximize content$/i }).query()
    ).toBeNull()
    await expect
      .element(screen.getByRole('button', { name: /^refresh$/i }))
      .toBeInTheDocument()
  })

  it('reorders tabs by dragging when enabled', async () => {
    const screen = await render(<Tabbar />)

    const homeTab = screen.getByRole('tab', { name: /^dashboard$/i }).element()
    const tasksTab = screen.getByRole('tab', { name: /^tasks$/i }).element()
    const dataTransfer = new DataTransfer()

    tasksTab.dispatchEvent(
      new DragEvent('dragstart', { bubbles: true, dataTransfer })
    )
    homeTab.dispatchEvent(
      new DragEvent('dragover', {
        bubbles: true,
        cancelable: true,
        dataTransfer,
      })
    )
    homeTab.dispatchEvent(
      new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer })
    )

    await vi.waitFor(() =>
      expect(useTabbarStore.getState().tabs.map((tab) => tab.key)).toEqual([
        '/tasks',
        '/',
        '/analytics',
      ])
    )
  })

  it('keeps the tab order when dragging is disabled', async () => {
    useTabbarPreferenceStore.setState({ draggable: false })

    const screen = await render(<Tabbar />)

    const homeTab = screen.getByRole('tab', { name: /^dashboard$/i }).element()
    const tasksTab = screen.getByRole('tab', { name: /^tasks$/i }).element()
    const dataTransfer = new DataTransfer()

    tasksTab.dispatchEvent(
      new DragEvent('dragstart', { bubbles: true, dataTransfer })
    )
    homeTab.dispatchEvent(
      new DragEvent('dragover', {
        bubbles: true,
        cancelable: true,
        dataTransfer,
      })
    )
    homeTab.dispatchEvent(
      new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer })
    )

    expect(useTabbarStore.getState().tabs.map((tab) => tab.key)).toEqual([
      '/',
      '/analytics',
      '/tasks',
    ])
  })

  it('hides the refresh button when disabled', async () => {
    useTabbarPreferenceStore.setState({ showRefresh: false })

    const screen = await render(<Tabbar />)

    expect(
      screen.getByRole('button', { name: /^refresh$/i }).query()
    ).toBeNull()
  })

  it('closes a tab with the middle mouse button when enabled', async () => {
    useTabbarPreferenceStore.setState({ middleClickToClose: true })

    const screen = await render(<Tabbar />)

    const tasksTab = screen.getByRole('tab', { name: /^tasks$/i }).element()
    tasksTab.dispatchEvent(
      new MouseEvent('auxclick', { bubbles: true, button: 1 })
    )

    await vi.waitFor(() =>
      expect(useTabbarStore.getState().tabs.map((tab) => tab.key)).toEqual([
        '/',
        '/analytics',
      ])
    )
    expect(router.push).toHaveBeenCalledWith('/analytics')
  })

  it('renders the chrome tab style by default', async () => {
    const screen = await render(<Tabbar />)

    expect(
      screen.container
        .querySelector('[data-slot="tabbar"]')
        ?.getAttribute('data-style-type')
    ).toBe('chrome')
  })

  it('draws the chrome tab background with round joins', async () => {
    const screen = await render(<Tabbar />)

    const tasksTab = screen.getByRole('tab', { name: /^tasks$/i })
    // The active tab owns two 7px SVG notches that blend it into the tabbar.
    expect(
      screen.container.querySelectorAll('svg path[d^="M 0 7 A 7 7"]').length
    ).toBeGreaterThan(0)
    expect(
      screen.container.querySelectorAll('svg path[d^="M 0 0 A 7 7"]').length
    ).toBeGreaterThan(0)

    const item = tasksTab.element().parentElement as HTMLElement
    expect(item.className).toContain('-mr-3')
    expect(item.querySelector('.bg-primary\\/15')).not.toBeNull()
  })

  it('hides the close button while a single tab is open', async () => {
    router.location = { href: '/', pathname: '/' }

    const screen = await render(<Tabbar />)

    await expect
      .element(screen.getByRole('tab', { name: /^dashboard$/i }))
      .toBeInTheDocument()
    expect(
      screen.container.querySelector('button[aria-label="Close dashboard tab"]')
    ).toBeNull()
  })

  it('unpins an affix tab from its pin icon', async () => {
    const screen = await render(<Tabbar />)

    await userEvent.click(
      screen.getByRole('button', { name: /^unpin analytics tab$/i })
    )

    expect(
      useTabbarStore.getState().tabs.find((tab) => tab.key === '/analytics')
        ?.affix
    ).toBe(false)
  })

  it('applies the selected tab style', async () => {
    useTabbarPreferenceStore.setState({ styleType: 'plain' })

    const screen = await render(<Tabbar />)

    expect(
      screen.container
        .querySelector('[data-slot="tabbar"]')
        ?.getAttribute('data-style-type')
    ).toBe('plain')
    expect(
      screen.getByRole('tab', { name: /^tasks$/i }).element().parentElement
        ?.className
    ).toContain('h-full')
  })

  it('keeps tabs open on middle click by default', async () => {
    const screen = await render(<Tabbar />)

    const tasksTab = screen.getByRole('tab', { name: /^tasks$/i }).element()
    tasksTab.dispatchEvent(
      new MouseEvent('auxclick', { bubbles: true, button: 1 })
    )

    expect(useTabbarStore.getState().tabs.map((tab) => tab.key)).toContain(
      '/tasks'
    )
  })

  it('hides the scroll buttons while the tabs fit', async () => {
    const screen = await render(<Tabbar />)

    await expect
      .element(screen.getByRole('tab', { name: /^tasks$/i }))
      .toBeInTheDocument()

    expect(
      screen
        .getByRole('button', { name: /^scroll tabs (left|right)$/i })
        .query()
    ).toBeNull()
  })

  it('shows scroll buttons that move through the overflowing tabs', async () => {
    const screen = await renderOverflowingTabbar()

    await expect
      .element(screen.getByRole('button', { name: /^scroll tabs right$/i }))
      .toBeInTheDocument()

    const tablist = screen.container.querySelector(
      '[role="tablist"]'
    ) as HTMLElement
    const scrollRight = screen.getByRole('button', {
      name: /^scroll tabs right$/i,
    })

    // The active tab is the first one, so the strip starts at the left edge.
    expect(tablist.scrollLeft).toBe(0)
    expect(
      screen
        .getByRole('button', { name: /^scroll tabs left$/i })
        .element()
        .getAttribute('aria-disabled')
    ).toBe('true')

    await userEvent.click(scrollRight)

    await vi.waitFor(() => expect(tablist.scrollLeft).toBeGreaterThan(0))
    await vi.waitFor(() =>
      expect(
        screen
          .getByRole('button', { name: /^scroll tabs left$/i })
          .element()
          .getAttribute('aria-disabled')
      ).toBe('false')
    )
  })

  it('scrolls the tab strip three times the wheel delta', async () => {
    const screen = await renderOverflowingTabbar()

    await expect
      .element(screen.getByRole('button', { name: /^scroll tabs right$/i }))
      .toBeInTheDocument()

    const tablist = screen.container.querySelector(
      '[role="tablist"]'
    ) as HTMLElement
    const before = tablist.scrollLeft

    tablist.dispatchEvent(
      new WheelEvent('wheel', { deltaY: 40, bubbles: true })
    )

    expect(tablist.scrollLeft).toBe(before + 120)
  })

  it('does not scroll the tab strip with the wheel when disabled', async () => {
    useTabbarPreferenceStore.setState({ wheelable: false })
    const screen = await renderOverflowingTabbar()

    const tablist = screen.container.querySelector(
      '[role="tablist"]'
    ) as HTMLElement

    tablist.dispatchEvent(
      new WheelEvent('wheel', { deltaY: 40, bubbles: true })
    )

    expect(tablist.scrollLeft).toBe(0)
  })

  it('sticks directly below the header height token', async () => {
    const screen = await render(<Tabbar />)

    const tabbar = screen.container.querySelector<HTMLElement>(
      '[data-slot="tabbar"]'
    )

    expect(tabbar?.classList.contains('sticky')).toBe(true)
    // vben offsets the tabbar by `header.height`, shared through the CSS var.
    expect(tabbar?.classList.contains('top-(--layout-header-height)')).toBe(
      true
    )
  })

  it('renders card tabs as bordered cards inset from the left', async () => {
    useTabbarPreferenceStore.setState({ styleType: 'card' })

    const screen = await render(<Tabbar />)

    const activeItem = screen.getByRole('tab', { name: /^tasks$/i }).element()
      .parentElement as HTMLElement
    // vben: `h-[calc(100%-6px)] rounded-md ml-2 border border-border`.
    expect(activeItem.classList.contains('ms-2')).toBe(true)
    expect(activeItem.classList.contains('h-[calc(100%-6px)]')).toBe(true)
    expect(activeItem.classList.contains('rounded-md')).toBe(true)
    expect(activeItem.classList.contains('border')).toBe(true)
    expect(activeItem.classList.contains('border-border')).toBe(true)
    // Active card tabs keep the primary tint on top of their own background.
    expect(activeItem.classList.contains('bg-primary/15')).toBe(true)

    const inactiveItem = screen
      .getByRole('tab', { name: /^dashboard$/i })
      .element().parentElement as HTMLElement
    expect(inactiveItem.classList.contains('border-border')).toBe(true)
    expect(inactiveItem.classList.contains('hover:bg-accent')).toBe(true)
  })

  it('divides plain tabs with borders and closes the last one', async () => {
    useTabbarPreferenceStore.setState({ styleType: 'plain' })

    const screen = await render(<Tabbar />)

    const firstItem = screen
      .getByRole('tab', { name: /^dashboard$/i })
      .element().parentElement as HTMLElement
    const middleItem = screen
      .getByRole('tab', { name: /^analytics$/i })
      .element().parentElement as HTMLElement
    const lastItem = screen.getByRole('tab', { name: /^tasks$/i }).element()
      .parentElement as HTMLElement

    // vben: `h-full border-border [&:not(:first-child)]:border-l last:border-r`.
    expect(firstItem.classList.contains('h-full')).toBe(true)
    expect(firstItem.classList.contains('border-s')).toBe(false)
    expect(middleItem.classList.contains('border-s')).toBe(true)
    expect(middleItem.classList.contains('last:border-e')).toBe(true)
    expect(lastItem.classList.contains('last:border-e')).toBe(true)
    expect(lastItem.classList.contains('bg-primary/15')).toBe(true)
  })

  it('animates the brisk indicator and pins the close icon to the edge', async () => {
    useTabbarPreferenceStore.setState({ styleType: 'brisk' })

    const screen = await render(<Tabbar />)

    const activeItem = screen.getByRole('tab', { name: /^tasks$/i }).element()
      .parentElement as HTMLElement
    expect(activeItem.className).toContain('after:bg-primary')
    expect(activeItem.classList.contains('after:scale-x-100')).toBe(true)

    // The close icon floats in the tab's trailing inset instead of pushing
    // the title, matching vben's `right-1.5` extra slot.
    const extra = activeItem.querySelector('button[aria-label^="Close"]')
      ?.parentElement as HTMLElement
    expect(extra.classList.contains('right-1.5')).toBe(true)
  })
})

// vben's context menu order (`use-tabbar.ts`): close, pin, maximize, reload,
// open-in-new-window, close-left, close-right, close-other, close-all — and
// its `getTabDisableState` gating (reload / close-left / close-right /
// close-other only apply to the active tab; close / close-all require more
// than one tab).
describe('Tabbar context menu', () => {
  const ANALYTICS = { key: '/analytics', path: '/analytics' }

  function setTabs() {
    useTabbarStore.setState({
      tabs: [HOME_TAB, { key: '/tasks', path: '/tasks' }, ANALYTICS],
      visitHistory: [],
      contentMaximized: false,
      refreshToken: 0,
    })
    router.location = { href: '/tasks', pathname: '/tasks' }
  }

  type TabbarScreen = {
    getByRole: (
      role: string,
      options: { name: RegExp }
    ) => { element(): Element }
  }

  async function openContextMenu(screen: TabbarScreen, name: RegExp) {
    const tab = screen.getByRole('tab', { name }).element()
    // vitest's userEvent has no rightClick; dispatch the native event that
    // React's root listener handles for `onContextMenu`.
    tab.dispatchEvent(
      new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: true,
        clientX: 20,
        clientY: 20,
      })
    )
    // React commits the overlay asynchronously after the contextmenu event.
    return vi.waitFor(() => {
      const menu = document.querySelector('[role="menu"]') as HTMLElement | null
      if (!menu) throw new Error('context menu did not open')
      return menu
    })
  }

  it('lists actions in the vben order', async () => {
    setTabs()
    const screen = await render(<Tabbar />)
    const menu = await openContextMenu(screen, /^tasks$/i)

    const labels = Array.from(menu.querySelectorAll('[role="menuitem"]')).map(
      (item) => item.textContent
    )
    expect(labels[0]).toBe('Close')
    expect(labels[1]).toBe('Pin tab')
    expect(labels[2]).toBe('Maximize content')
    expect(labels[3]).toBe('Refresh')
    expect(labels).toContain('Open in new window')
    expect(labels).toContain('Close other tabs')
    expect(labels).toContain('Close all tabs')
  })

  it('disables tab-scoped actions for a non-active tab', async () => {
    setTabs()
    const screen = await render(<Tabbar />)
    const menu = await openContextMenu(screen, /^analytics$/i)

    const state = Object.fromEntries(
      Array.from(menu.querySelectorAll('[role="menuitem"]')).map((item) => [
        item.textContent,
        (item as HTMLButtonElement).disabled,
      ])
    )
    expect(state['Close']).toBe(false)
    expect(state['Pin tab']).toBe(false)
    expect(state['Refresh']).toBe(true)
    expect(state['Close tabs on the left']).toBe(true)
    expect(state['Close tabs on the right']).toBe(true)
    expect(state['Close other tabs']).toBe(true)
    expect(state['Close all tabs']).toBe(false)
  })

  it('keeps tab-scoped actions usable for the active tab', async () => {
    setTabs()
    const screen = await render(<Tabbar />)
    const menu = await openContextMenu(screen, /^tasks$/i)

    const state = Object.fromEntries(
      Array.from(menu.querySelectorAll('[role="menuitem"]')).map((item) => [
        item.textContent,
        (item as HTMLButtonElement).disabled,
      ])
    )
    expect(state['Refresh']).toBe(false)
    // Only the affix Dashboard tab sits on the left of Tasks.
    expect(state['Close tabs on the left']).toBe(true)
    expect(state['Close tabs on the right']).toBe(false)
    expect(state['Close other tabs']).toBe(false)
    expect(state['Close']).toBe(false)
  })

  it('disables close for an affix tab while close-all stays usable', async () => {
    // Mounting the tabbar re-inserts the affix tabs (Dashboard + Analytics),
    // matching vben where only the plain close action is gated on the affix
    // flag and close-all is disabled solely with a single remaining tab.
    useTabbarStore.setState({
      tabs: [HOME_TAB],
      visitHistory: [],
      contentMaximized: false,
      refreshToken: 0,
    })
    router.location = { href: '/', pathname: '/' }
    const screen = await render(<Tabbar />)
    const menu = await openContextMenu(screen, /^dashboard$/i)

    const state = Object.fromEntries(
      Array.from(menu.querySelectorAll('[role="menuitem"]')).map((item) => [
        item.textContent,
        (item as HTMLButtonElement).disabled,
      ])
    )
    expect(state['Close']).toBe(true)
    // The affix Dashboard tab offers "Unpin tab" instead of "Pin tab".
    expect(state['Unpin tab']).toBe(false)
    expect(state['Close all tabs']).toBe(false)
  })

  it('skips the tab of a route marked hideInTab', async () => {
    router.location = { href: '/about', pathname: '/about' }
    await render(<Tabbar />)

    await vi.waitFor(() => {
      const keys = useTabbarStore.getState().tabs.map((tab) => tab.key)
      expect(keys).toContain('/analytics')
      expect(keys).not.toContain('/about')
    })
  })

  it('pins a tab marked affixTab in the navigation tree', async () => {
    router.location = { href: '/analytics', pathname: '/analytics' }
    await render(<Tabbar />)

    await vi.waitFor(() => {
      const analytics = useTabbarStore
        .getState()
        .tabs.find((tab) => tab.key === '/analytics')
      expect(analytics?.affix).toBe(true)
    })
  })
})
