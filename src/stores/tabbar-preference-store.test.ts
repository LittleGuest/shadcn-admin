import { beforeEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_TABBAR_PREFERENCES,
  useTabbarPreferenceStore,
} from './tabbar-preference-store'

function resetStore() {
  localStorage.removeItem('tabbar-preference-storage')
  useTabbarPreferenceStore.setState({ ...DEFAULT_TABBAR_PREFERENCES })
}

describe('useTabbarPreferenceStore', () => {
  beforeEach(resetStore)

  it('exposes vben-compatible defaults', () => {
    const state = useTabbarPreferenceStore.getState()

    expect(state.enabled).toBe(true)
    expect(state.persist).toBe(true)
    expect(state.visitHistory).toBe(true)
    expect(state.maxCount).toBe(0)
    expect(state.showIcon).toBe(true)
    expect(state.showMore).toBe(true)
    expect(state.showMaximize).toBe(true)
    expect(state.showRefresh).toBe(true)
    expect(state.wheelable).toBe(true)
    expect(state.draggable).toBe(true)
    expect(state.middleClickToClose).toBe(false)
  })

  it('updates individual preferences', () => {
    const state = useTabbarPreferenceStore.getState()

    state.setEnabled(false)
    state.setPersist(false)
    state.setVisitHistory(false)
    state.setMaxCount(10)
    state.setShowIcon(false)
    state.setShowMore(false)
    state.setShowMaximize(false)
    state.setShowRefresh(false)
    state.setWheelable(false)
    state.setDraggable(false)
    state.setMiddleClickToClose(true)

    expect(useTabbarPreferenceStore.getState()).toMatchObject({
      enabled: false,
      persist: false,
      visitHistory: false,
      maxCount: 10,
      showIcon: false,
      showMore: false,
      showMaximize: false,
      showRefresh: false,
      wheelable: false,
      draggable: false,
      middleClickToClose: true,
    })
  })

  it('resets back to defaults', () => {
    const state = useTabbarPreferenceStore.getState()
    state.setEnabled(false)
    state.setMiddleClickToClose(true)

    useTabbarPreferenceStore.getState().reset()

    expect(useTabbarPreferenceStore.getState()).toMatchObject(
      DEFAULT_TABBAR_PREFERENCES
    )
  })
})
