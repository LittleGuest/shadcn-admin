import type { LayoutType } from '@/context/layout-provider'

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

export function hasSidebarLayout(layout: LayoutType): boolean {
  return (
    isMixedNavLayout(layout) ||
    isSideMixedNavLayout(layout) ||
    isSideNavLayout(layout) ||
    isHeaderMixedNavLayout(layout) ||
    isHeaderSidebarNavLayout(layout)
  )
}

export function hasBreadcrumbLayout(layout: LayoutType): boolean {
  return (
    isSideNavLayout(layout) ||
    isSideMixedNavLayout(layout) ||
    isHeaderSidebarNavLayout(layout)
  )
}

export function hasSplitNavLayout(layout: LayoutType): boolean {
  return isMixedNavLayout(layout)
}

export function hasAutoActivateChildLayout(layout: LayoutType): boolean {
  return (
    isSideMixedNavLayout(layout) ||
    isMixedNavLayout(layout) ||
    isHeaderMixedNavLayout(layout)
  )
}

export function hasTwoColumnLayout(layout: LayoutType): boolean {
  return isSideMixedNavLayout(layout) || isHeaderMixedNavLayout(layout)
}
