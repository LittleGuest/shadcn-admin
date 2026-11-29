import { beforeEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_BREADCRUMB_PREFERENCES,
  useBreadcrumbStore,
} from './breadcrumb-store'

function resetStore() {
  localStorage.removeItem('breadcrumb-preference-storage')
  useBreadcrumbStore.setState({ ...DEFAULT_BREADCRUMB_PREFERENCES })
}

describe('useBreadcrumbStore', () => {
  beforeEach(resetStore)

  it('exposes vben-compatible defaults', () => {
    const state = useBreadcrumbStore.getState()

    expect(state.enabled).toBe(true)
    expect(state.showIcon).toBe(true)
    expect(state.showHome).toBe(false)
    expect(state.hideOnlyOne).toBe(false)
    expect(state.styleType).toBe('normal')
  })

  it('updates individual preferences', () => {
    const state = useBreadcrumbStore.getState()

    state.setEnabled(false)
    state.setShowIcon(false)
    state.setShowHome(true)
    state.setHideOnlyOne(true)
    state.setStyleType('background')

    expect(useBreadcrumbStore.getState()).toMatchObject({
      enabled: false,
      showIcon: false,
      showHome: true,
      hideOnlyOne: true,
      styleType: 'background',
    })
  })

  it('resets back to defaults', () => {
    const state = useBreadcrumbStore.getState()
    state.setEnabled(false)
    state.setStyleType('background')

    useBreadcrumbStore.getState().reset()

    expect(useBreadcrumbStore.getState()).toMatchObject(
      DEFAULT_BREADCRUMB_PREFERENCES
    )
  })
})
