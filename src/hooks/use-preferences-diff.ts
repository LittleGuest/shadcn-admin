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
import {
  hasPreferencesDiff,
  type PreferenceContextValues,
  type PreferenceStoreSources,
} from '@/lib/preferences-snapshot'

export function usePreferencesDiff(
  context: PreferenceContextValues,
  defaultContext: PreferenceContextValues
): boolean {
  const sources: PreferenceStoreSources = {
    app: useAppPreferenceStore(),
    themePreferences: useThemePreferenceStore(),
    breadcrumb: useBreadcrumbStore(),
    tabbar: useTabbarPreferenceStore(),
    header: useHeaderPreferenceStore(),
    transition: useTransitionStore(),
    shortcutKeys: useShortcutKeysStore(),
    widget: useWidgetPreferenceStore(),
    watermark: useWatermarkStore(),
    copyright: useCopyrightStore(),
    timezone: useTimezoneStore(),
    extension: usePreferencesExtensionStore(),
  }

  return hasPreferencesDiff(context, defaultContext, sources)
}
