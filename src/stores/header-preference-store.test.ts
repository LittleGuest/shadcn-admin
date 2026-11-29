import { beforeEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_HEADER_PREFERENCES,
  useHeaderPreferenceStore,
} from './header-preference-store'

function resetStore() {
  localStorage.removeItem('header-preference-storage')
  useHeaderPreferenceStore.setState({
    ...DEFAULT_HEADER_PREFERENCES,
    hidden: false,
  })
}

describe('useHeaderPreferenceStore', () => {
  beforeEach(resetStore)

  it('exposes vben-compatible defaults', () => {
    const state = useHeaderPreferenceStore.getState()

    expect(state.enabled).toBe(true)
    expect(state.mode).toBe('fixed')
    expect(state.menuAlign).toBe('start')
    expect(state.hidden).toBe(false)
  })

  it('updates individual preferences', () => {
    const state = useHeaderPreferenceStore.getState()

    state.setEnabled(false)
    state.setMode('auto-scroll')
    state.setMenuAlign('center')

    expect(useHeaderPreferenceStore.getState()).toMatchObject({
      enabled: false,
      mode: 'auto-scroll',
      menuAlign: 'center',
    })
  })

  it('reveals the header again when the mode changes', () => {
    useHeaderPreferenceStore.setState({ hidden: true })

    useHeaderPreferenceStore.getState().setMode('auto')

    expect(useHeaderPreferenceStore.getState().hidden).toBe(false)
  })

  it('resets back to defaults', () => {
    const state = useHeaderPreferenceStore.getState()
    state.setEnabled(false)
    state.setMode('static')
    state.setMenuAlign('end')
    state.setHidden(true)

    useHeaderPreferenceStore.getState().reset()

    expect(useHeaderPreferenceStore.getState()).toMatchObject({
      ...DEFAULT_HEADER_PREFERENCES,
      hidden: false,
    })
  })
})
