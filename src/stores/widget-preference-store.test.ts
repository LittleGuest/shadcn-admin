import { beforeEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_WIDGET_PREFERENCES,
  resolveWidgetPosition,
  useWidgetPreferenceStore,
} from './widget-preference-store'

function resetStore() {
  localStorage.removeItem('widget-preference-storage')
  useWidgetPreferenceStore.setState({
    order: [...DEFAULT_WIDGET_PREFERENCES.order],
    position: { ...DEFAULT_WIDGET_PREFERENCES.position },
    visibility: { ...DEFAULT_WIDGET_PREFERENCES.visibility },
  })
}

describe('useWidgetPreferenceStore', () => {
  beforeEach(resetStore)

  it('exposes vben-compatible defaults', () => {
    const state = useWidgetPreferenceStore.getState()

    expect(state.order).toEqual([
      'globalSearch',
      'preferences',
      'themeToggle',
      'languageToggle',
      'timezone',
      'fullscreen',
      'refresh',
      'notification',
      'lockScreenBtn',
      'logoutBtn',
    ])
    expect(state.visibility.themeToggle).toBe(true)
    expect(state.position.themeToggle).toBe('header')
    // vben's preferences button defaults to `auto`, which resolves to the
    // header while the layout has one.
    expect(state.position.preferences).toBe('auto')
  })

  it('resolves the auto preferences position like vben', () => {
    const context = {
      headerEnabled: true,
      contentMaximized: false,
      isMobile: false,
    }

    // vben resolves `auto` to the header whenever a header exists, regardless
    // of the layout preset (`isShowHeaderNav` is just `header.enable`).
    expect(resolveWidgetPosition('preferences', 'auto', context)).toBe('header')
    expect(
      resolveWidgetPosition('preferences', 'auto', {
        ...context,
        headerEnabled: false,
      })
    ).toBe('fixed')
    expect(
      resolveWidgetPosition('preferences', 'auto', {
        ...context,
        isMobile: true,
      })
    ).toBe('fixed')
    expect(
      resolveWidgetPosition('preferences', 'auto', {
        ...context,
        contentMaximized: true,
      })
    ).toBe('fixed')
    expect(
      resolveWidgetPosition('preferences', 'auto', {
        ...context,
        isFullContent: true,
      })
    ).toBe('fixed')
    // Explicit positions are kept as-is.
    expect(resolveWidgetPosition('preferences', 'header', context)).toBe(
      'header'
    )
    expect(resolveWidgetPosition('themeToggle', 'header', context)).toBe(
      'header'
    )
  })

  it('moves a widget to the user dropdown or hidden', () => {
    useWidgetPreferenceStore
      .getState()
      .setPosition('themeToggle', 'user-dropdown')

    expect(useWidgetPreferenceStore.getState().position.themeToggle).toBe(
      'user-dropdown'
    )
    expect(useWidgetPreferenceStore.getState().visibility.themeToggle).toBe(
      true
    )

    useWidgetPreferenceStore.getState().setPosition('refresh', 'none')

    expect(useWidgetPreferenceStore.getState().position.refresh).toBe('none')
    expect(useWidgetPreferenceStore.getState().visibility.refresh).toBe(false)
  })

  it('toggles the visibility of a widget', () => {
    useWidgetPreferenceStore.getState().setVisible('themeToggle', false)

    expect(useWidgetPreferenceStore.getState().visibility.themeToggle).toBe(
      false
    )
    expect(useWidgetPreferenceStore.getState().visibility.refresh).toBe(true)
  })

  it('reorders a widget by dropping it onto another one', () => {
    useWidgetPreferenceStore.getState().reorderWidgets('logoutBtn', 'refresh')

    expect(useWidgetPreferenceStore.getState().order).toEqual([
      'globalSearch',
      'preferences',
      'themeToggle',
      'languageToggle',
      'timezone',
      'fullscreen',
      'logoutBtn',
      'refresh',
      'notification',
      'lockScreenBtn',
    ])
  })

  it('resets back to defaults', () => {
    const state = useWidgetPreferenceStore.getState()
    state.setVisible('refresh', false)
    state.reorderWidgets('logoutBtn', 'globalSearch')

    useWidgetPreferenceStore.getState().reset()

    expect(useWidgetPreferenceStore.getState().order).toEqual(
      DEFAULT_WIDGET_PREFERENCES.order
    )
    expect(useWidgetPreferenceStore.getState().visibility).toEqual(
      DEFAULT_WIDGET_PREFERENCES.visibility
    )
  })
})
