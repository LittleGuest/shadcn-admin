import type { LayoutType } from '@/context/layout-provider'

/**
 * Predicates for the root layout presets. They mirror the `usePreferences`
 * computed values of vue-vben-admin
 * (`packages/@core/preferences/src/use-preferences.ts`), which the preference
 * blocks use to grey out the sections a preset simply ignores.
 */
export function isFullContentLayout(layout: LayoutType): boolean {
  return layout === 'full-content'
}

export function isSideNavLayout(layout: LayoutType): boolean {
  return layout === 'sidebar-nav'
}

export function isSideMixedNavLayout(layout: LayoutType): boolean {
  return layout === 'sidebar-mixed-nav'
}

export function isHeaderNavLayout(layout: LayoutType): boolean {
  return layout === 'header-nav'
}

export function isHeaderMixedNavLayout(layout: LayoutType): boolean {
  return layout === 'header-mixed-nav'
}

export function isHeaderSidebarNavLayout(layout: LayoutType): boolean {
  return layout === 'header-sidebar-nav'
}

export function isMixedNavLayout(layout: LayoutType): boolean {
  return layout === 'mixed-nav'
}

/** Presets that render a sidebar at all (vben's `isSideMode`). */
export function hasSidebarLayout(layout: LayoutType): boolean {
  return (
    isMixedNavLayout(layout) ||
    isSideMixedNavLayout(layout) ||
    isSideNavLayout(layout) ||
    isHeaderMixedNavLayout(layout) ||
    isHeaderSidebarNavLayout(layout)
  )
}

/**
 * Presets that render a breadcrumb in the header. vben additionally requires an
 * enabled header and excludes the mixed / horizontal presets, see
 * `showBreadcrumbConfig` in `preferences-drawer.vue`.
 */
export function hasBreadcrumbLayout(layout: LayoutType): boolean {
  return (
    isSideNavLayout(layout) ||
    isSideMixedNavLayout(layout) ||
    isHeaderSidebarNavLayout(layout)
  )
}

/** Presets whose sidebar can split root menus from their submenus. */
export function hasSplitNavLayout(layout: LayoutType): boolean {
  return isMixedNavLayout(layout)
}

/** Presets whose submenu enables vben's `sidebar.autoActivateChild`. */
export function hasAutoActivateChildLayout(layout: LayoutType): boolean {
  return (
    isSideMixedNavLayout(layout) ||
    isMixedNavLayout(layout) ||
    isHeaderMixedNavLayout(layout)
  )
}

/** Presets that render the two-column sidebar submenu (semi dark sub menu). */
export function hasTwoColumnLayout(layout: LayoutType): boolean {
  return isSideMixedNavLayout(layout) || isHeaderMixedNavLayout(layout)
}
