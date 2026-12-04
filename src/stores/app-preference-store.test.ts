import { beforeEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_APP_PREFERENCES,
  useAppPreferenceStore,
} from './app-preference-store'

function resetStore() {
  localStorage.removeItem('app-preference-storage')
  useAppPreferenceStore.setState({ ...DEFAULT_APP_PREFERENCES })
}

describe('useAppPreferenceStore', () => {
  beforeEach(resetStore)

  it('exposes vben-compatible defaults', () => {
    expect(useAppPreferenceStore.getState().dynamicTitle).toBe(true)
    expect(useAppPreferenceStore.getState().enableCheckUpdates).toBe(true)
    expect(useAppPreferenceStore.getState().enableCopyPreferences).toBe(true)
    expect(
      useAppPreferenceStore.getState().enableStickyPreferencesNavigationBar
    ).toBe(true)
    expect(useAppPreferenceStore.getState().authPageLayout).toBe('panel-right')
    expect(useAppPreferenceStore.getState().loginExpiredMode).toBe('page')
    expect(useAppPreferenceStore.getState().accessMode).toBe('frontend')
    expect(useAppPreferenceStore.getState().enablePreferences).toBe(true)
    expect(useAppPreferenceStore.getState().enableRefreshToken).toBe(false)
    expect(useAppPreferenceStore.getState().zIndex).toBe(200)
  })

  it('toggles the preferences entry and refresh token preferences', () => {
    useAppPreferenceStore.getState().setEnablePreferences(false)
    useAppPreferenceStore.getState().setEnableRefreshToken(true)

    expect(useAppPreferenceStore.getState().enablePreferences).toBe(false)
    expect(useAppPreferenceStore.getState().enableRefreshToken).toBe(true)
  })

  it('clamps the base z-index to a sane range', () => {
    useAppPreferenceStore.getState().setZIndex(10.6)
    expect(useAppPreferenceStore.getState().zIndex).toBe(11)

    useAppPreferenceStore.getState().setZIndex(99999)
    expect(useAppPreferenceStore.getState().zIndex).toBe(3000)

    useAppPreferenceStore.getState().setZIndex(-5)
    expect(useAppPreferenceStore.getState().zIndex).toBe(0)
  })

  it('updates the access mode preference', () => {
    useAppPreferenceStore.getState().setAccessMode('mixed')

    expect(useAppPreferenceStore.getState().accessMode).toBe('mixed')
  })

  it('updates the dynamic title preference', () => {
    useAppPreferenceStore.getState().setDynamicTitle(false)

    expect(useAppPreferenceStore.getState().dynamicTitle).toBe(false)
  })

  it('updates the check updates preference', () => {
    useAppPreferenceStore.getState().setEnableCheckUpdates(false)

    expect(useAppPreferenceStore.getState().enableCheckUpdates).toBe(false)
  })

  it('updates the copy preferences button preference', () => {
    useAppPreferenceStore.getState().setEnableCopyPreferences(false)

    expect(useAppPreferenceStore.getState().enableCopyPreferences).toBe(false)
  })

  it('updates the sticky preferences navigation bar preference', () => {
    useAppPreferenceStore
      .getState()
      .setEnableStickyPreferencesNavigationBar(false)

    expect(
      useAppPreferenceStore.getState().enableStickyPreferencesNavigationBar
    ).toBe(false)
  })

  it('resets back to defaults', () => {
    useAppPreferenceStore.getState().setDynamicTitle(false)
    useAppPreferenceStore.getState().setEnableCheckUpdates(false)
    useAppPreferenceStore.getState().setEnableCopyPreferences(false)
    useAppPreferenceStore
      .getState()
      .setEnableStickyPreferencesNavigationBar(false)
    useAppPreferenceStore.getState().setAuthPageLayout('panel-center')

    useAppPreferenceStore.getState().reset()

    expect(useAppPreferenceStore.getState()).toMatchObject(
      DEFAULT_APP_PREFERENCES
    )
  })
})
