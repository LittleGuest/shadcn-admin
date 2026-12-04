import {
  type AppPreferences,
  DEFAULT_APP_PREFERENCES,
  useAppPreferenceStore,
} from '@/stores/app-preference-store'
import {
  type BreadcrumbPreferences,
  DEFAULT_BREADCRUMB_PREFERENCES,
  useBreadcrumbStore,
} from '@/stores/breadcrumb-store'
import { DEFAULT_COPYRIGHT, useCopyrightStore } from '@/stores/copyright-store'
import {
  DEFAULT_HEADER_PREFERENCES,
  type HeaderPreferences,
  useHeaderPreferenceStore,
} from '@/stores/header-preference-store'
import {
  DEFAULT_SHORTCUT_KEYS_PREFERENCES,
  type ShortcutKeysPreferences,
  useShortcutKeysStore,
} from '@/stores/shortcut-keys-store'
import {
  DEFAULT_TABBAR_PREFERENCES,
  type TabbarPreferences,
  useTabbarPreferenceStore,
} from '@/stores/tabbar-preference-store'
import {
  DEFAULT_THEME_PREFERENCES,
  type ThemePreferences,
  useThemePreferenceStore,
} from '@/stores/theme-preference-store'
import { getSystemTimezone, useTimezoneStore } from '@/stores/timezone-store'
import {
  DEFAULT_TRANSITION_PREFERENCES,
  type TransitionPreferences,
  useTransitionStore,
} from '@/stores/transition-store'
import { useWatermarkStore } from '@/stores/watermark-store'
import {
  DEFAULT_WIDGET_PREFERENCES,
  type WidgetPreferences,
  useWidgetPreferenceStore,
} from '@/stores/widget-preference-store'

/**
 * Preference values that live in React context (theme / layout /
 * locale) instead of a zustand store. The preferences drawer collects them and
 * passes them in so the snapshot can be built as plain JSON.
 */
export type PreferenceContextValues = {
  theme: {
    mode: string
    primaryColor: string
    customPrimaryColor: string
    radius: string | null
    fontSize: number
    grayMode: boolean
    weakMode: boolean
  }
  layout: {
    layoutType: string
    collapsible: string
    variant: string
    contentCompact: string
    accordion: boolean
    navigationStyle: string
    navigationSplit: boolean
    footerEnabled: boolean
    footerFixed: boolean
    sidebarEnabled: boolean
    sidebarWidth: number
    sidebarDraggable: boolean
    sidebarCollapsed: boolean
    sidebarExpandOnHover: boolean
    sidebarCollapsedShowTitle: boolean
    sidebarCollapsedButton: boolean
    sidebarFixedButton: boolean
    sidebarAutoActivateChild: boolean
  }
  locale: string
}

/** The store-backed preference values needed to build a snapshot. */
export type PreferenceStoreSources = {
  app: Pick<
    AppPreferences,
    | 'dynamicTitle'
    | 'enableCheckUpdates'
    | 'enableCopyPreferences'
    | 'enablePreferences'
    | 'enableRefreshToken'
    | 'zIndex'
    | 'enableStickyPreferencesNavigationBar'
    | 'authPageLayout'
  >
  themePreferences: ThemePreferences
  breadcrumb: BreadcrumbPreferences
  tabbar: TabbarPreferences
  header: HeaderPreferences
  transition: TransitionPreferences
  shortcutKeys: ShortcutKeysPreferences
  widget: WidgetPreferences
  watermark: { enabled: boolean; content: string }
  copyright: typeof DEFAULT_COPYRIGHT
  timezone: { timezone: string }
}

/** Read the current preference values from every zustand preference store. */
function readPreferenceSources(): PreferenceStoreSources {
  return {
    app: useAppPreferenceStore.getState(),
    themePreferences: useThemePreferenceStore.getState(),
    breadcrumb: useBreadcrumbStore.getState(),
    tabbar: useTabbarPreferenceStore.getState(),
    header: useHeaderPreferenceStore.getState(),
    transition: useTransitionStore.getState(),
    shortcutKeys: useShortcutKeysStore.getState(),
    widget: useWidgetPreferenceStore.getState(),
    watermark: useWatermarkStore.getState(),
    copyright: useCopyrightStore.getState(),
    timezone: useTimezoneStore.getState(),
  }
}

/**
 * Assemble a preference snapshot as plain JSON.
 * Every field is listed explicitly so the key order is stable, which lets the
 * snapshot be compared with `JSON.stringify` to detect changes.
 */
function assemblePreferences(
  context: PreferenceContextValues,
  sources: PreferenceStoreSources
): Record<string, unknown> {
  const {
    app,
    themePreferences,
    breadcrumb,
    tabbar,
    header,
    transition,
    shortcutKeys,
    widget,
    watermark,
    copyright,
  } = sources

  return {
    app: {
      dynamicTitle: app.dynamicTitle,
      enableCheckUpdates: app.enableCheckUpdates,
      enableCopyPreferences: app.enableCopyPreferences,
      enablePreferences: app.enablePreferences,
      enableRefreshToken: app.enableRefreshToken,
      zIndex: app.zIndex,
      enableStickyPreferencesNavigationBar:
        app.enableStickyPreferencesNavigationBar,
      authPageLayout: app.authPageLayout,
    },
    theme: {
      mode: context.theme.mode,
      primaryColor: context.theme.primaryColor,
      customPrimaryColor: context.theme.customPrimaryColor,
      radius: context.theme.radius,
      fontSize: context.theme.fontSize,
      grayMode: context.theme.grayMode,
      weakMode: context.theme.weakMode,
      semiDarkHeader: themePreferences.semiDarkHeader,
      semiDarkSidebar: themePreferences.semiDarkSidebar,
      semiDarkSidebarSub: themePreferences.semiDarkSidebarSub,
    },
    layout: {
      layoutType: context.layout.layoutType,
      collapsible: context.layout.collapsible,
      variant: context.layout.variant,
      contentCompact: context.layout.contentCompact,
      accordion: context.layout.accordion,
      navigationStyle: context.layout.navigationStyle,
      navigationSplit: context.layout.navigationSplit,
      footerEnabled: context.layout.footerEnabled,
      footerFixed: context.layout.footerFixed,
      sidebarEnabled: context.layout.sidebarEnabled,
      sidebarWidth: context.layout.sidebarWidth,
      sidebarDraggable: context.layout.sidebarDraggable,
      sidebarCollapsed: context.layout.sidebarCollapsed,
      sidebarExpandOnHover: context.layout.sidebarExpandOnHover,
      sidebarCollapsedShowTitle: context.layout.sidebarCollapsedShowTitle,
      sidebarCollapsedButton: context.layout.sidebarCollapsedButton,
      sidebarFixedButton: context.layout.sidebarFixedButton,
      sidebarAutoActivateChild: context.layout.sidebarAutoActivateChild,
    },
    breadcrumb: {
      enabled: breadcrumb.enabled,
      showIcon: breadcrumb.showIcon,
      showHome: breadcrumb.showHome,
      hideOnlyOne: breadcrumb.hideOnlyOne,
      styleType: breadcrumb.styleType,
    },
    tabbar: {
      enabled: tabbar.enabled,
      persist: tabbar.persist,
      visitHistory: tabbar.visitHistory,
      maxCount: tabbar.maxCount,
      showIcon: tabbar.showIcon,
      showMore: tabbar.showMore,
      showMaximize: tabbar.showMaximize,
      showRefresh: tabbar.showRefresh,
      wheelable: tabbar.wheelable,
      draggable: tabbar.draggable,
      middleClickToClose: tabbar.middleClickToClose,
      styleType: tabbar.styleType,
    },
    header: {
      enabled: header.enabled,
      mode: header.mode,
      menuAlign: header.menuAlign,
    },
    transition: {
      enabled: transition.enabled,
      loading: transition.loading,
      progress: transition.progress,
      name: transition.name,
    },
    shortcutKeys: {
      enabled: shortcutKeys.enabled,
      globalSearch: shortcutKeys.globalSearch,
      globalLogout: shortcutKeys.globalLogout,
      globalLockScreen: shortcutKeys.globalLockScreen,
      globalPreferences: shortcutKeys.globalPreferences,
      globalEscape: shortcutKeys.globalEscape,
    },
    widget: {
      order: widget.order,
      position: widget.position,
    },
    watermark: {
      enabled: watermark.enabled,
      content: watermark.content,
    },
    copyright: {
      enabled: copyright.enabled,
      companyName: copyright.companyName,
      companySiteLink: copyright.companySiteLink,
      date: copyright.date,
      icp: copyright.icp,
      icpLink: copyright.icpLink,
    },
    timezone: sources.timezone.timezone,
    locale: context.locale,
  }
}

/**
 * Collect the current preference values into a single JSON-serialisable object.
 * Mirrors vben's "copy preferences" action from the preferences drawer.
 */
export function buildPreferencesSnapshot(
  context: PreferenceContextValues,
  sources: PreferenceStoreSources = readPreferenceSources()
): Record<string, unknown> {
  return assemblePreferences(context, sources)
}

/**
 * Build the snapshot produced by "reset all settings", mirroring vben's reset
 * action. The timezone resets to the system timezone, matching the store.
 */
export function buildDefaultPreferencesSnapshot(
  defaultContext: PreferenceContextValues
): Record<string, unknown> {
  return assemblePreferences(defaultContext, {
    app: DEFAULT_APP_PREFERENCES,
    themePreferences: DEFAULT_THEME_PREFERENCES,
    breadcrumb: DEFAULT_BREADCRUMB_PREFERENCES,
    tabbar: DEFAULT_TABBAR_PREFERENCES,
    header: DEFAULT_HEADER_PREFERENCES,
    transition: DEFAULT_TRANSITION_PREFERENCES,
    shortcutKeys: DEFAULT_SHORTCUT_KEYS_PREFERENCES,
    widget: DEFAULT_WIDGET_PREFERENCES,
    watermark: { enabled: false, content: '' },
    copyright: DEFAULT_COPYRIGHT,
    timezone: { timezone: getSystemTimezone() },
  })
}

/**
 * Whether any preference currently differs from its default.
 * Mirrors vben's `diffPreference` check: the reset button shows a dot and the
 * reset/copy actions are disabled when nothing has been changed.
 */
export function hasPreferencesDiff(
  context: PreferenceContextValues,
  defaultContext: PreferenceContextValues,
  sources: PreferenceStoreSources = readPreferenceSources()
): boolean {
  return (
    JSON.stringify(buildPreferencesSnapshot(context, sources)) !==
    JSON.stringify(buildDefaultPreferencesSnapshot(defaultContext))
  )
}
