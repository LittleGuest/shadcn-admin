import { afterEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { useHeaderPreferenceStore } from '@/stores/header-preference-store'
import { useTabbarPreferenceStore } from '@/stores/tabbar-preference-store'
import { useTabbarStore } from '@/stores/tabbar-store'
import { ContentSpinner, getContentOverlayInsets } from './content-spinner'

const layout = vi.hoisted(() => ({
  type: 'sidebar-nav',
  footerEnabled: false,
  footerFixed: false,
}))

vi.mock('@/context/layout-provider', () => ({
  useEffectiveLayoutType: () => layout.type,
  useLayout: () => ({
    footerEnabled: layout.footerEnabled,
    footerFixed: layout.footerFixed,
  }),
}))

vi.mock('@tanstack/react-router', () => ({
  useRouterState: (options?: {
    select?: (state: { status: string }) => unknown
  }) =>
    options?.select
      ? options.select({ status: 'idle' })
      : { status: 'idle' },
}))

const baseInput = {
  layoutType: 'sidebar-nav',
  headerEnabled: true,
  headerMode: 'fixed',
  headerHidden: false,
  tabbarEnabled: true,
  contentMaximized: false,
  footerEnabled: false,
  footerFixed: false,
}

describe('getContentOverlayInsets', () => {
  it('starts below the visible header and tabbar', () => {
    expect(getContentOverlayInsets(baseInput)).toEqual({ top: 88, bottom: 0 })
  })

  it('ignores a header and tabbar hidden by scroll', () => {
    expect(
      getContentOverlayInsets({
        ...baseInput,
        headerMode: 'auto-scroll',
        headerHidden: true,
      })
    ).toEqual({ top: 0, bottom: 0 })
  })

  it('keeps the tabbar offset when the header is disabled or content is maximized', () => {
    expect(
      getContentOverlayInsets({ ...baseInput, headerEnabled: false })
    ).toEqual({ top: 38, bottom: 0 })
    expect(
      getContentOverlayInsets({ ...baseInput, contentMaximized: true })
    ).toEqual({ top: 38, bottom: 0 })
  })

  it('stops above a fixed footer only', () => {
    expect(
      getContentOverlayInsets({
        ...baseInput,
        footerEnabled: true,
        footerFixed: true,
      })
    ).toEqual({ top: 88, bottom: 32 })
    expect(
      getContentOverlayInsets({
        ...baseInput,
        footerEnabled: true,
        footerFixed: false,
      })
    ).toEqual({ top: 88, bottom: 0 })
  })

  it('fills the viewport for the full-content layout', () => {
    expect(
      getContentOverlayInsets({
        ...baseInput,
        layoutType: 'full-content',
        footerEnabled: true,
        footerFixed: true,
      })
    ).toEqual({ top: 0, bottom: 0 })
  })
})

describe('ContentSpinner overlay', () => {
  afterEach(() => {
    layout.type = 'sidebar-nav'
    layout.footerEnabled = false
    layout.footerFixed = false
    useHeaderPreferenceStore.setState({
      enabled: true,
      mode: 'fixed',
      hidden: false,
    })
    useTabbarPreferenceStore.setState({ enabled: true })
    useTabbarStore.setState({ contentMaximized: false })
  })

  it('pins the overlay to the visible content viewport instead of the document', async () => {
    layout.footerEnabled = true
    layout.footerFixed = true
    const screen = await render(<ContentSpinner />)

    const overlay = screen.container.querySelector<HTMLElement>(
      '[data-slot="content-spinner"]'
    )

    expect(overlay).not.toBeNull()
    expect(overlay?.classList.contains('fixed')).toBe(true)
    expect(overlay?.classList.contains('inset-0')).toBe(false)
    expect(overlay?.style.top).toBe('88px')
    expect(overlay?.style.bottom).toBe('32px')
  })

  it('expands to the full viewport when the header is scrolled away', async () => {
    useHeaderPreferenceStore.setState({
      enabled: true,
      mode: 'auto-scroll',
      hidden: true,
    })
    const screen = await render(<ContentSpinner />)

    const overlay = screen.container.querySelector<HTMLElement>(
      '[data-slot="content-spinner"]'
    )

    expect(overlay?.style.top).toBe('0px')
  })
})