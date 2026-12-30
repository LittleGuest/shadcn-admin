import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import {
  DEFAULT_WIDGET_PREFERENCES,
  useWidgetPreferenceStore,
} from '@/stores/widget-preference-store'
import { HeaderWidgets } from './header-widgets'

const mobile = vi.hoisted(() => ({ value: false }))

vi.mock('@/hooks/use-mobile', () => ({
  useIsMobile: () => mobile.value,
}))

vi.mock('@/hooks/use-widget-position', () => ({
  useWidgetPositionContext: () => ({
    headerEnabled: true,
    contentMaximized: false,
    isMobile: mobile.value,
    isFullContent: false,
  }),
}))

vi.mock('@/context/header-user-slot-provider', () => ({
  useHeaderUserSlot: () => undefined,
}))

vi.mock('@/components/profile-dropdown', () => ({
  ProfileDropdown: () => <div data-testid='profile-dropdown' />,
}))

vi.mock('./widget-renderer', () => ({
  WidgetRenderer: ({ widgetKey }: { widgetKey: string }) => (
    <button type='button' data-testid={`widget-${widgetKey}`}>
      {widgetKey}
    </button>
  ),
}))

describe('HeaderWidgets', () => {
  beforeEach(() => {
    // Another test file may leave a hidden widget in the shared localStorage.
    useWidgetPreferenceStore.setState({
      order: [...DEFAULT_WIDGET_PREFERENCES.order],
      position: { ...DEFAULT_WIDGET_PREFERENCES.position },
      visibility: { ...DEFAULT_WIDGET_PREFERENCES.visibility },
    })
  })

  afterEach(() => {
    mobile.value = false
    vi.restoreAllMocks()
  })

  it('keeps all header widgets in one non-scrolling row on desktop', async () => {
    const screen = await render(<HeaderWidgets />)

    const actions = screen.container.querySelector<HTMLElement>(
      '[data-layout-region="header-actions"]'
    )

    expect(actions).not.toBeNull()
    expect(actions?.classList.contains('overflow-x-auto')).toBe(false)
    expect(actions?.classList.contains('shrink-0')).toBe(true)
    expect(actions?.querySelectorAll('[data-testid^="widget-"]').length).toBe(
      DEFAULT_WIDGET_PREFERENCES.order.length
    )

    const dropdown = screen.container.querySelector<HTMLElement>(
      '[data-testid="profile-dropdown"]'
    )
    expect(dropdown?.parentElement).toBe(actions?.parentElement)
    expect(dropdown?.parentElement?.classList.contains('shrink-0')).toBe(false)
  })

  it('lets the header widgets scroll horizontally on mobile and pins the user dropdown outside', async () => {
    mobile.value = true
    const screen = await render(<HeaderWidgets />)

    const actions = screen.container.querySelector<HTMLElement>(
      '[data-layout-region="header-actions"]'
    )
    const dropdown = screen.container.querySelector<HTMLElement>(
      '[data-testid="profile-dropdown"]'
    )

    expect(actions?.classList.contains('overflow-x-auto')).toBe(true)
    expect(actions?.classList.contains('min-w-0')).toBe(true)
    expect(actions?.classList.contains('[&>*]:shrink-0')).toBe(true)
    expect(
      actions?.querySelector('[data-testid="profile-dropdown"]')
    ).toBeNull()
    expect(dropdown?.parentElement?.classList.contains('shrink-0')).toBe(true)
    expect(dropdown?.parentElement).not.toBe(actions)
  })
})
