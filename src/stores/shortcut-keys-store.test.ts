import { beforeEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_SHORTCUT_KEYS_PREFERENCES,
  useShortcutKeysStore,
} from './shortcut-keys-store'

function resetStore() {
  localStorage.removeItem('shortcut-keys-preference-storage')
  useShortcutKeysStore.setState({ ...DEFAULT_SHORTCUT_KEYS_PREFERENCES })
}

describe('useShortcutKeysStore', () => {
  beforeEach(resetStore)

  it('exposes vben-compatible defaults', () => {
    const state = useShortcutKeysStore.getState()

    expect(state.enabled).toBe(true)
    expect(state.globalSearch).toBe(true)
    expect(state.globalLogout).toBe(true)
    expect(state.globalLockScreen).toBe(true)
    expect(state.globalEscape).toBe(false)
  })

  it('updates individual preferences', () => {
    const state = useShortcutKeysStore.getState()

    state.setEnabled(false)
    state.setGlobalSearch(false)
    state.setGlobalLogout(false)
    state.setGlobalLockScreen(false)
    state.setGlobalEscape(true)

    expect(useShortcutKeysStore.getState()).toMatchObject({
      enabled: false,
      globalSearch: false,
      globalLogout: false,
      globalLockScreen: false,
      globalEscape: true,
    })
  })

  it('resets back to defaults', () => {
    const state = useShortcutKeysStore.getState()
    state.setEnabled(false)
    state.setGlobalLockScreen(false)

    useShortcutKeysStore.getState().reset()

    expect(useShortcutKeysStore.getState()).toMatchObject(
      DEFAULT_SHORTCUT_KEYS_PREFERENCES
    )
  })
})
