import { beforeEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_PREFERENCES_EXTENSION,
  usePreferencesExtensionStore,
} from './preferences-extension-store'

function resetStore() {
  localStorage.removeItem('preferences-extension-storage')
  usePreferencesExtensionStore.setState({ ...DEFAULT_PREFERENCES_EXTENSION })
}

describe('usePreferencesExtensionStore', () => {
  beforeEach(resetStore)

  it('exposes the web-antd extension defaults', () => {
    expect(usePreferencesExtensionStore.getState()).toMatchObject({
      enableFormFullscreen: true,
      tenantMode: 'single',
      defaultTableSize: 20,
      reportTitle: '',
    })
  })

  it('updates the form fullscreen switch and tenant mode', () => {
    usePreferencesExtensionStore.getState().setEnableFormFullscreen(false)
    usePreferencesExtensionStore.getState().setTenantMode('multi')

    expect(usePreferencesExtensionStore.getState().enableFormFullscreen).toBe(
      false
    )
    expect(usePreferencesExtensionStore.getState().tenantMode).toBe('multi')
  })

  it('clamps the default table size between 10 and 200', () => {
    usePreferencesExtensionStore.getState().setDefaultTableSize(30)
    expect(usePreferencesExtensionStore.getState().defaultTableSize).toBe(30)

    usePreferencesExtensionStore.getState().setDefaultTableSize(2)
    expect(usePreferencesExtensionStore.getState().defaultTableSize).toBe(10)

    usePreferencesExtensionStore.getState().setDefaultTableSize(999)
    expect(usePreferencesExtensionStore.getState().defaultTableSize).toBe(200)
  })

  it('updates the report title and resets back to defaults', () => {
    usePreferencesExtensionStore.getState().setReportTitle('月度销售报表')
    expect(usePreferencesExtensionStore.getState().reportTitle).toBe(
      '月度销售报表'
    )

    usePreferencesExtensionStore.getState().reset()

    expect(usePreferencesExtensionStore.getState()).toMatchObject(
      DEFAULT_PREFERENCES_EXTENSION
    )
  })
})
