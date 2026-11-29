import { clearCookies } from '@/test-utils/cookies'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { getCookie, setCookie } from '@/lib/cookies'
import {
  DEFAULT_SIDEBAR_AUTO_ACTIVATE_CHILD,
  DEFAULT_SIDEBAR_COLLAPSED,
  DEFAULT_SIDEBAR_COLLAPSED_BUTTON,
  DEFAULT_SIDEBAR_COLLAPSED_SHOW_TITLE,
  DEFAULT_SIDEBAR_DRAGGABLE,
  DEFAULT_SIDEBAR_EXPAND_ON_HOVER,
  DEFAULT_SIDEBAR_FIXED_BUTTON,
  SIDEBAR_WIDTH_MAX,
  LayoutProvider,
  useLayout,
} from './layout-provider'

function Harness() {
  const {
    sidebarDraggable,
    setSidebarDraggable,
    sidebarWidth,
    setSidebarWidth,
    sidebarCollapsed,
    setSidebarCollapsed,
    sidebarExpandOnHover,
    setSidebarExpandOnHover,
    sidebarCollapsedShowTitle,
    setSidebarCollapsedShowTitle,
    sidebarCollapsedButton,
    setSidebarCollapsedButton,
    sidebarFixedButton,
    setSidebarFixedButton,
    autoActivateChild,
    setAutoActivateChild,
    resetLayout,
  } = useLayout()

  return (
    <div>
      <span data-testid='draggable'>{String(sidebarDraggable)}</span>
      <span data-testid='width'>{String(sidebarWidth)}</span>
      <span data-testid='collapsed'>{String(sidebarCollapsed)}</span>
      <span data-testid='expand-on-hover'>{String(sidebarExpandOnHover)}</span>
      <span data-testid='collapsed-show-title'>
        {String(sidebarCollapsedShowTitle)}
      </span>
      <span data-testid='collapsed-button'>
        {String(sidebarCollapsedButton)}
      </span>
      <span data-testid='fixed-button'>{String(sidebarFixedButton)}</span>
      <span data-testid='auto-activate-child'>{String(autoActivateChild)}</span>
      <button type='button' onClick={() => setSidebarDraggable(false)}>
        disable-draggable
      </button>
      <button type='button' onClick={() => setSidebarWidth(SIDEBAR_WIDTH_MAX)}>
        widen
      </button>
      <button type='button' onClick={() => setSidebarCollapsed(true)}>
        collapse-sidebar
      </button>
      <button type='button' onClick={() => setSidebarExpandOnHover(false)}>
        disable-expand-on-hover
      </button>
      <button type='button' onClick={() => setSidebarCollapsedShowTitle(true)}>
        show-collapsed-title
      </button>
      <button type='button' onClick={() => setSidebarCollapsedButton(false)}>
        hide-collapsed-button
      </button>
      <button type='button' onClick={() => setSidebarFixedButton(false)}>
        hide-fixed-button
      </button>
      <button type='button' onClick={() => setAutoActivateChild(true)}>
        enable-auto-activate-child
      </button>
      <button type='button' onClick={resetLayout}>
        reset
      </button>
    </div>
  )
}

async function renderHarness() {
  return await render(
    <LayoutProvider>
      <Harness />
    </LayoutProvider>
  )
}

function LayoutTypeHarness() {
  const { layoutType, setLayoutType, resetLayout } = useLayout()

  return (
    <div>
      <span data-testid='layout-type'>{layoutType}</span>
      <button type='button' onClick={() => setLayoutType('header-nav')}>
        use-header-nav
      </button>
      <button type='button' onClick={resetLayout}>
        reset-layout-type
      </button>
    </div>
  )
}

async function renderLayoutTypeHarness() {
  return await render(
    <LayoutProvider>
      <LayoutTypeHarness />
    </LayoutProvider>
  )
}

describe('LayoutProvider layout type preference', () => {
  beforeEach(() => clearCookies())
  afterEach(() => clearCookies())

  it('uses the sidebar layout by default', async () => {
    const screen = await renderLayoutTypeHarness()

    await expect
      .element(screen.getByTestId('layout-type'))
      .toHaveTextContent('sidebar-nav')
    expect(getCookie('layout_type')).toBeUndefined()
  })

  it('persists the header layout and restores the default on reset', async () => {
    const screen = await renderLayoutTypeHarness()

    await userEvent.click(
      screen.getByRole('button', { name: 'use-header-nav' })
    )

    await expect
      .element(screen.getByTestId('layout-type'))
      .toHaveTextContent('header-nav')
    expect(getCookie('layout_type')).toBe('header-nav')

    await userEvent.click(
      screen.getByRole('button', { name: 'reset-layout-type' })
    )

    await expect
      .element(screen.getByTestId('layout-type'))
      .toHaveTextContent('sidebar-nav')
  })

  it('restores the saved mixed layout', async () => {
    setCookie('layout_type', 'mixed-nav')
    const mixedScreen = await renderLayoutTypeHarness()
    await expect
      .element(mixedScreen.getByTestId('layout-type'))
      .toHaveTextContent('mixed-nav')
  })

  it('restores the saved two column layout', async () => {
    setCookie('layout_type', 'sidebar-mixed-nav')
    const screen = await renderLayoutTypeHarness()

    await expect
      .element(screen.getByTestId('layout-type'))
      .toHaveTextContent('sidebar-mixed-nav')
  })

  it('restores the saved header sidebar layout', async () => {
    setCookie('layout_type', 'header-sidebar-nav')
    const screen = await renderLayoutTypeHarness()

    await expect
      .element(screen.getByTestId('layout-type'))
      .toHaveTextContent('header-sidebar-nav')
  })

  it('restores the saved header mixed layout', async () => {
    setCookie('layout_type', 'header-mixed-nav')
    const screen = await renderLayoutTypeHarness()

    await expect
      .element(screen.getByTestId('layout-type'))
      .toHaveTextContent('header-mixed-nav')
  })

  it('falls back to the sidebar layout for unknown saved values', async () => {
    setCookie('layout_type', 'unknown-layout')
    const screen = await renderLayoutTypeHarness()

    await expect
      .element(screen.getByTestId('layout-type'))
      .toHaveTextContent('sidebar-nav')
  })
})

describe('LayoutProvider sidebar drag preference', () => {
  beforeEach(() => clearCookies())
  afterEach(() => clearCookies())

  it('enables dragging by default', async () => {
    const screen = await renderHarness()

    await expect
      .element(screen.getByTestId('draggable'))
      .toHaveTextContent(String(DEFAULT_SIDEBAR_DRAGGABLE))
    expect(getCookie('layout_sidebar_draggable')).toBeUndefined()
  })

  it('persists the draggable preference and restores it on reset', async () => {
    const screen = await renderHarness()

    await userEvent.click(
      screen.getByRole('button', { name: 'disable-draggable' })
    )

    await expect
      .element(screen.getByTestId('draggable'))
      .toHaveTextContent('false')
    expect(getCookie('layout_sidebar_draggable')).toBe('false')

    await userEvent.click(screen.getByRole('button', { name: 'reset' }))

    await expect
      .element(screen.getByTestId('draggable'))
      .toHaveTextContent(String(DEFAULT_SIDEBAR_DRAGGABLE))
  })

  it('clamps the sidebar width to the supported range', async () => {
    const screen = await renderHarness()

    await userEvent.click(screen.getByRole('button', { name: 'widen' }))

    await expect
      .element(screen.getByTestId('width'))
      .toHaveTextContent(String(SIDEBAR_WIDTH_MAX))
  })
})

describe('LayoutProvider sidebar collapse preference', () => {
  beforeEach(() => clearCookies())
  afterEach(() => clearCookies())

  it('is expanded with expand-on-hover enabled by default', async () => {
    const screen = await renderHarness()

    await expect
      .element(screen.getByTestId('collapsed'))
      .toHaveTextContent(String(DEFAULT_SIDEBAR_COLLAPSED))
    await expect
      .element(screen.getByTestId('expand-on-hover'))
      .toHaveTextContent(String(DEFAULT_SIDEBAR_EXPAND_ON_HOVER))
    expect(getCookie('layout_sidebar_collapsed')).toBeUndefined()
    expect(getCookie('layout_sidebar_expand_on_hover')).toBeUndefined()
  })

  it('persists the collapse and expand-on-hover preferences', async () => {
    const screen = await renderHarness()

    await userEvent.click(
      screen.getByRole('button', { name: 'collapse-sidebar' })
    )
    await expect
      .element(screen.getByTestId('collapsed'))
      .toHaveTextContent('true')
    expect(getCookie('layout_sidebar_collapsed')).toBe('true')

    await userEvent.click(
      screen.getByRole('button', { name: 'disable-expand-on-hover' })
    )
    await expect
      .element(screen.getByTestId('expand-on-hover'))
      .toHaveTextContent('false')
    expect(getCookie('layout_sidebar_expand_on_hover')).toBe('false')
  })

  it('restores the defaults on reset', async () => {
    const screen = await renderHarness()

    await userEvent.click(
      screen.getByRole('button', { name: 'collapse-sidebar' })
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'disable-expand-on-hover' })
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'show-collapsed-title' })
    )
    await userEvent.click(screen.getByRole('button', { name: 'reset' }))

    await expect
      .element(screen.getByTestId('collapsed'))
      .toHaveTextContent(String(DEFAULT_SIDEBAR_COLLAPSED))
    await expect
      .element(screen.getByTestId('expand-on-hover'))
      .toHaveTextContent(String(DEFAULT_SIDEBAR_EXPAND_ON_HOVER))
    await expect
      .element(screen.getByTestId('collapsed-show-title'))
      .toHaveTextContent(String(DEFAULT_SIDEBAR_COLLAPSED_SHOW_TITLE))
  })

  it('persists the collapsed show title preference', async () => {
    const screen = await renderHarness()

    await userEvent.click(
      screen.getByRole('button', { name: 'show-collapsed-title' })
    )

    await expect
      .element(screen.getByTestId('collapsed-show-title'))
      .toHaveTextContent('true')
    expect(getCookie('layout_sidebar_collapsed_show_title')).toBe('true')
  })
})

describe('LayoutProvider sidebar buttons preference', () => {
  beforeEach(() => clearCookies())
  afterEach(() => clearCookies())

  it('shows both action buttons by default', async () => {
    const screen = await renderHarness()

    await expect
      .element(screen.getByTestId('collapsed-button'))
      .toHaveTextContent(String(DEFAULT_SIDEBAR_COLLAPSED_BUTTON))
    await expect
      .element(screen.getByTestId('fixed-button'))
      .toHaveTextContent(String(DEFAULT_SIDEBAR_FIXED_BUTTON))
    expect(getCookie('layout_sidebar_collapsed_button')).toBeUndefined()
    expect(getCookie('layout_sidebar_fixed_button')).toBeUndefined()
  })

  it('persists the button visibility preferences and restores them on reset', async () => {
    const screen = await renderHarness()

    await userEvent.click(
      screen.getByRole('button', { name: 'hide-collapsed-button' })
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'hide-fixed-button' })
    )

    await expect
      .element(screen.getByTestId('collapsed-button'))
      .toHaveTextContent('false')
    await expect
      .element(screen.getByTestId('fixed-button'))
      .toHaveTextContent('false')
    expect(getCookie('layout_sidebar_collapsed_button')).toBe('false')
    expect(getCookie('layout_sidebar_fixed_button')).toBe('false')

    await userEvent.click(screen.getByRole('button', { name: 'reset' }))

    await expect
      .element(screen.getByTestId('collapsed-button'))
      .toHaveTextContent(String(DEFAULT_SIDEBAR_COLLAPSED_BUTTON))
    await expect
      .element(screen.getByTestId('fixed-button'))
      .toHaveTextContent(String(DEFAULT_SIDEBAR_FIXED_BUTTON))
  })
})

describe('LayoutProvider autoActivateChild preference', () => {
  beforeEach(() => clearCookies())
  afterEach(() => clearCookies())

  it('is disabled by default', async () => {
    const screen = await renderHarness()

    await expect
      .element(screen.getByTestId('auto-activate-child'))
      .toHaveTextContent(String(DEFAULT_SIDEBAR_AUTO_ACTIVATE_CHILD))
    expect(getCookie('layout_sidebar_auto_activate_child')).toBeUndefined()
  })

  it('persists the preference and restores the default on reset', async () => {
    const screen = await renderHarness()

    await userEvent.click(
      screen.getByRole('button', { name: 'enable-auto-activate-child' })
    )

    await expect
      .element(screen.getByTestId('auto-activate-child'))
      .toHaveTextContent('true')
    expect(getCookie('layout_sidebar_auto_activate_child')).toBe('true')

    await userEvent.click(screen.getByRole('button', { name: 'reset' }))

    await expect
      .element(screen.getByTestId('auto-activate-child'))
      .toHaveTextContent(String(DEFAULT_SIDEBAR_AUTO_ACTIVATE_CHILD))
  })
})

function VariantHarness() {
  const { variant, defaultVariant, setVariant, resetLayout } = useLayout()

  return (
    <div>
      <span data-testid='variant'>{variant}</span>
      <span data-testid='default-variant'>{defaultVariant}</span>
      <button type='button' onClick={() => setVariant('inset')}>
        use-inset-variant
      </button>
      <button type='button' onClick={resetLayout}>
        reset-variant
      </button>
    </div>
  )
}

describe('LayoutProvider sidebar variant preference', () => {
  beforeEach(() => clearCookies())
  afterEach(() => clearCookies())

  it('renders the flush sidebar variant by default', async () => {
    const screen = await render(
      <LayoutProvider>
        <VariantHarness />
      </LayoutProvider>
    )

    // vben keeps the content region flush with the sidebar and the header, so
    // the inset (8px margin) variant must not be the default.
    await expect
      .element(screen.getByTestId('variant'))
      .toHaveTextContent('sidebar')
    await expect
      .element(screen.getByTestId('default-variant'))
      .toHaveTextContent('sidebar')
    expect(getCookie('layout_variant')).toBeUndefined()
  })

  it('persists the chosen variant and restores the default on reset', async () => {
    const screen = await render(
      <LayoutProvider>
        <VariantHarness />
      </LayoutProvider>
    )

    await userEvent.click(
      screen.getByRole('button', { name: 'use-inset-variant' })
    )

    await expect
      .element(screen.getByTestId('variant'))
      .toHaveTextContent('inset')
    expect(getCookie('layout_variant')).toBe('inset')

    await userEvent.click(screen.getByRole('button', { name: 'reset-variant' }))

    await expect
      .element(screen.getByTestId('variant'))
      .toHaveTextContent('sidebar')
    expect(getCookie('layout_variant')).toBe('sidebar')
  })
})
