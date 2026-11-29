import type { NavGroup, NavItem } from '@/components/layout/types'
import { isExternalUrl } from './nav-link'

export function normalizePath(path: string) {
  return path.length > 1 ? path.replace(/\/+$/, '') : path
}

export function isItemActive(pathname: string, item: NavItem): boolean {
  // External links and `openInNewWindow` items never own the current route.
  if (item.url && isExternalUrl(item.url)) return false

  if (item.url) {
    const url = normalizePath(item.url.split('?')[0])
    const current = normalizePath(pathname)
    const matches =
      url === '/'
        ? current === '/'
        : current === url || current.startsWith(`${url}/`)
    if (matches) return true
  }
  return item.items?.some((sub) => isItemActive(pathname, sub)) ?? false
}

export function isGroupActive(pathname: string, group: NavGroup) {
  return group.items.some((item) => isItemActive(pathname, item))
}

/**
 * First navigable URL of a menu item: its own link, otherwise the first link
 * found in its nested items. Mirrors vben's default sub-menu resolution.
 * External links are skipped because they leave the SPA.
 */
export function getFirstNavUrl(item: NavItem): string | undefined {
  if (item.url && !isExternalUrl(item.url)) return item.url
  for (const sub of item.items ?? []) {
    const url = getFirstNavUrl(sub)
    if (url) return url
  }
  return undefined
}

/** First navigable URL of a navigation group. */
export function getGroupDefaultUrl(group: NavGroup): string | undefined {
  for (const item of group.items) {
    const url = getFirstNavUrl(item)
    if (url) return url
  }
  return undefined
}
