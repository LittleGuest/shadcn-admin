import { DEFAULT_LOCALE } from '@/locales/i18n'
import { beforeEach, describe, expect, it } from 'vitest'
import { useAppPreferenceStore } from '@/stores/app-preference-store'
import { useBreadcrumbStore } from '@/stores/breadcrumb-store'
import { useCopyrightStore } from '@/stores/copyright-store'
import { useHeaderPreferenceStore } from '@/stores/header-preference-store'
import { usePreferencesExtensionStore } from '@/stores/preferences-extension-store'
import { useShortcutKeysStore } from '@/stores/shortcut-keys-store'
import { useTabbarPreferenceStore } from '@/stores/tabbar-preference-store'
import { useThemePreferenceStore } from '@/stores/theme-preference-store'
import { useTimezoneStore } from '@/stores/timezone-store'
import { useTransitionStore } from '@/stores/transition-store'
import { useWatermarkStore } from '@/stores/watermark-store'
import { useWidgetPreferenceStore } from '@/stores/widget-preference-store'
import { DEFAULT_CUSTOM_COLOR, DEFAULT_FONT_SIZE } from '@/lib/theme-colors'
import {
  buildPreferencesSnapshot,
  hasPreferencesDiff,
  type PreferenceContextValues,
} from './preferences-snapshot'

const context: PreferenceContextValues = {
  theme: {
    mode: 'dark',
    primaryColor: 'default',
    customPrimaryColor: '#2563eb',
    radius: '0.5',
    fontSize: 16,
    grayMode: false,
    weakMode: false,
  },
  layout: {
    layoutType: 'sidebar-nav',
    collapsible: 'icon',
    variant: 'inset',
    contentCompact: 'wide',
    accordion: true,
    navigationStyle: 'rounded',
    navigationSplit: true,
    footerEnabled: false,
    footerFixed: false,
    sidebarEnabled: true,
    sidebarWidth: 224,
    sidebarDraggable: true,
    sidebarCollapsed: false,
    sidebarExpandOnHover: true,
    sidebarCollapsedShowTitle: false,
    sidebarCollapsedButton: true,
    sidebarFixedButton: true,
    sidebarAutoActivateChild: false,
  },
  locale: 'en',
}

const defaultContext: PreferenceContextValues = {
  theme: {
    mode: 'system',
    primaryColor: 'none',
    customPrimaryColor: DEFAULT_CUSTOM_COLOR,
    radius: null,
    fontSize: DEFAULT_FONT_SIZE,
    grayMode: false,
    weakMode: false,
  },
  layout: {
    layoutType: 'sidebar-nav',
    collapsible: 'icon',
    variant: 'inset',
    contentCompact: 'wide',
    accordion: true,
    navigationStyle: 'rounded',
    navigationSplit: true,
    footerEnabled: false,
    footerFixed: false,
    sidebarEnabled: true,
    sidebarWidth: 224,
    sidebarDraggable: true,
    sidebarCollapsed: false,
    sidebarExpandOnHover: true,
    sidebarCollapsedShowTitle: false,
    sidebarCollapsedButton: true,
    sidebarFixedButton: true,
    sidebarAutoActivateChild: false,
  },
  locale: DEFAULT_LOCALE,
}

function resetPreferenceStores() {
  useAppPreferenceStore.getState().reset()
  useBreadcrumbStore.getState().reset()
  useCopyrightStore.getState().reset()
  useHeaderPreferenceStore.getState().reset()
  useShortcutKeysStore.getState().reset()
  useTabbarPreferenceStore.getState().reset()
  useThemePreferenceStore.getState().reset()
  useTimezoneStore.getState().reset()
  useTransitionStore.getState().reset()
  useWatermarkStore.getState().reset()
  useWidgetPreferenceStore.getState().reset()
  usePreferencesExtensionStore.getState().reset()
}

describe('buildPreferencesSnapshot', () => {
  beforeEach(resetPreferenceStores)

  it('merges context values and current store preferences', () => {
    useThemePreferenceStore.setState({ semiDarkHeader: true })
    useTabbarPreferenceStore.setState({ styleType: 'card', maxCount: 8 })
    useWatermarkStore.setState({ enabled: true, content: 'hello' })
    usePreferencesExtensionStore.setState({ tenantMode: 'multi' })

    const snapshot = buildPreferencesSnapshot(context)

    expect(snapshot).toMatchObject({
      app: { enableCopyPreferences: true },
      theme: { mode: 'dark', semiDarkHeader: true, fontSize: 16 },
      layout: { variant: 'inset', sidebarWidth: 224 },
      tabbar: { styleType: 'card', maxCount: 8 },
      shortcutKeys: { globalEscape: false },
      watermark: { enabled: true, content: 'hello' },
      custom: {
        enableFormFullscreen: true,
        tenantMode: 'multi',
        defaultTableSize: 20,
        reportTitle: '',
      },
      locale: 'en',
    })
  })
})

describe('hasPreferencesDiff', () => {
  beforeEach(resetPreferenceStores)

  it('reports no diff when preferences match the defaults', () => {
    expect(hasPreferencesDiff(defaultContext, defaultContext)).toBe(false)
  })

  it('reports a diff after a store preference changes', () => {
    useTabbarPreferenceStore.setState({ styleType: 'card' })

    expect(hasPreferencesDiff(defaultContext, defaultContext)).toBe(true)
  })

  it('reports a diff after a context preference changes', () => {
    const changed: PreferenceContextValues = {
      ...defaultContext,
      theme: { ...defaultContext.theme, mode: 'dark' },
    }

    expect(hasPreferencesDiff(changed, defaultContext)).toBe(true)
  })
})
