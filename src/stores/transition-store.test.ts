import { beforeEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_TRANSITION_PREFERENCES,
  useTransitionStore,
} from './transition-store'

function resetStore() {
  localStorage.removeItem('transition-preference-storage')
  useTransitionStore.setState({ ...DEFAULT_TRANSITION_PREFERENCES })
}

describe('useTransitionStore', () => {
  beforeEach(resetStore)

  it('exposes vben-compatible defaults', () => {
    const state = useTransitionStore.getState()

    expect(state.enabled).toBe(true)
    expect(state.loading).toBe(true)
    expect(state.progress).toBe(true)
    expect(state.name).toBe('fade-slide')
  })

  it('updates individual preferences', () => {
    const state = useTransitionStore.getState()

    state.setEnabled(false)
    state.setLoading(false)
    state.setProgress(false)
    state.setName('fade-up')

    expect(useTransitionStore.getState()).toMatchObject({
      enabled: false,
      loading: false,
      progress: false,
      name: 'fade-up',
    })
  })

  it('resets back to defaults', () => {
    const state = useTransitionStore.getState()
    state.setEnabled(false)
    state.setName('fade-down')

    useTransitionStore.getState().reset()

    expect(useTransitionStore.getState()).toMatchObject(
      DEFAULT_TRANSITION_PREFERENCES
    )
  })
})
