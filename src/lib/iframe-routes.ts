import { sidebarData } from '@/components/layout/data/sidebar-data'
import { type NavItem } from '@/components/layout/types'
import { isExternalUrl } from './nav-link'

function normalizePath(path: string) {
  return path.length > 1 ? path.replace(/\/+$/, '') : path
}

/** pathname -> embedded page URL, collected from the sidebar navigation tree. */
const iframeSrcMap = new Map<string, string>()

function collectIframeSrc(items: NavItem[]) {
  for (const item of items) {
    if (
      item.iframeSrc &&
      typeof item.url === 'string' &&
      !isExternalUrl(item.url)
    ) {
      iframeSrcMap.set(normalizePath(item.url), item.iframeSrc)
    }
    if (item.items?.length) collectIframeSrc(item.items as NavItem[])
  }
}

sidebarData.navGroups.forEach((group) => collectIframeSrc(group.items))

/**
 * vben's `meta.iframeSrc`: the route renders an embedded page instead of a
 * local component, and the tabbar keeps one iframe alive per open tab.
 */
export function getIframeSrc(pathname: string): string | undefined {
  return iframeSrcMap.get(normalizePath(pathname))
}

/** Every pathname that renders an embedded page. */
export function getIframePaths(): string[] {
  return [...iframeSrcMap.keys()]
}
