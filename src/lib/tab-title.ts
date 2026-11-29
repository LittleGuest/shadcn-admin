import { type ElementType } from 'react'
import { sidebarData } from '@/components/layout/data/sidebar-data'
import { type NavItem } from '@/components/layout/types'
import { isExternalUrl } from './nav-link'

function normalizePath(path: string) {
  return path.length > 1 ? path.replace(/\/+$/, '') : path
}

function collectTitles(items: NavItem[], map: Map<string, string>) {
  for (const item of items) {
    if (item.url && !isExternalUrl(item.url)) {
      map.set(normalizePath(item.url), item.title)
    }
    if (item.items?.length) collectTitles(item.items as NavItem[], map)
  }
}

function collectIcons(items: NavItem[], map: Map<string, ElementType>) {
  for (const item of items) {
    if (item.url && item.icon && !isExternalUrl(item.url)) {
      map.set(normalizePath(item.url), item.icon)
    }
    if (item.items?.length) collectIcons(item.items as NavItem[], map)
  }
}

const titleMap = new Map<string, string>()
const iconMap = new Map<string, ElementType>()
sidebarData.navGroups.forEach((group) => {
  collectTitles(group.items, titleMap)
  collectIcons(group.items, iconMap)
})

/**
 * Find the exact match for a pathname, or the deepest matching prefix
 * (e.g. `/users/42` -> `/users`).
 */
function findClosest<T>(pathname: string, map: Map<string, T>): T | undefined {
  const path = normalizePath(pathname)
  const exact = map.get(path)
  if (exact !== undefined) return exact

  let bestUrl = ''
  let best: T | undefined

  for (const [url, value] of map) {
    if (
      url !== '/' &&
      path.startsWith(`${url}/`) &&
      url.length > bestUrl.length
    ) {
      bestUrl = url
      best = value
    }
  }

  return best
}

/**
 * Resolve the i18n title key for a pathname from the sidebar navigation tree.
 */
export function getTabTitleKey(pathname: string): string | undefined {
  return findClosest(pathname, titleMap)
}

/**
 * Resolve the icon for a pathname from the sidebar navigation tree.
 */
export function getTabIcon(pathname: string): ElementType | undefined {
  return findClosest(pathname, iconMap)
}

/**
 * Prettify an unknown pathname so every tab still has a readable title.
 */
export function getFallbackTabTitle(pathname: string) {
  const segment = normalizePath(pathname).split('/').filter(Boolean).pop()
  if (!segment) return ''

  return segment
    .split(/[-_]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}
