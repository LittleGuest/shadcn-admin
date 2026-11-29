import { beforeEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_THEME_PREFERENCES,
  useThemePreferenceStore,
} from './theme-preference-store'

function resetStore() {
  localStorage.removeItem('theme-preference-storage')
  useThemePreferenceStore.setState({ ...DEFAULT_THEME_PREFERENCES })
}

describe('useThemePreferenceStore', () => {
  beforeEach(resetStore)

  it('exposes vben-compatible defaults', () => {
    const state = useThemePreferenceStore.getState()

    expect(state.semiDarkSidebar).toBe(false)
    expect(state.semiDarkSidebarSub).toBe(false)
    expect(state.semiDarkHeader).toBe(false)
  })

  it('updates individual preferences', () => {
    const state = useThemePreferenceStore.getState()

    state.setSemiDarkSidebar(true)
    state.setSemiDarkSidebarSub(true)
    state.setSemiDarkHeader(true)

    expect(useThemePreferenceStore.getState()).toMatchObject({
      semiDarkSidebar: true,
      semiDarkSidebarSub: true,
      semiDarkHeader: true,
    })
  })

  it('resets the sub-menu preference when the sidebar preference is turned off', () => {
    const state = useThemePreferenceStore.getState()

    state.setSemiDarkSidebar(true)
    state.setSemiDarkSidebarSub(true)
    state.setSemiDarkSidebar(false)

    expect(useThemePreferenceStore.getState()).toMatchObject({
      semiDarkSidebar: false,
      semiDarkSidebarSub: false,
    })
  })

  it('persists the preferences to localStorage', () => {
    useThemePreferenceStore.getState().setSemiDarkSidebar(true)

    expect(localStorage.getItem('theme-preference-storage')).toContain(
      '"semiDarkSidebar":true'
    )
  })

  it('resets back to defaults', () => {
    const state = useThemePreferenceStore.getState()
    state.setSemiDarkSidebar(true)
    state.setSemiDarkHeader(true)

    useThemePreferenceStore.getState().reset()

    expect(useThemePreferenceStore.getState()).toMatchObject({
      ...DEFAULT_THEME_PREFERENCES,
    })
  })
})
