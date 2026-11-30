import type { ElementType } from 'react'
import type { LinkProps } from '@tanstack/react-router'
import { sidebarData } from '@/components/layout/data/sidebar-data'
import type { NavGroup, NavItem } from '@/components/layout/types'

export type SearchEntryUrl = LinkProps['to'] | (string & {})

export type SearchEntry = {
  /** Stable identity of the entry. */
  id: string
  /** i18n key of the menu title. */
  titleKey: string
  /** Resolved navigation target. */
  url: SearchEntryUrl
  icon?: ElementType
  /** vben's `meta.openInNewWindow`: external links open in a new tab. */
  newWindow?: boolean
}

/**
 * Resolve the first navigable url of a menu branch. vben's menu records always
 * carry a `path`, while this project's collapsible groups rely on the first
 * child route, so the group itself stays searchable.
 */
function firstNavigableUrl(item: NavItem): SearchEntryUrl | undefined {
  if ('url' in item && item.url) return item.url

  const children = 'items' in item ? item.items : undefined
  for (const child of children ?? []) {
    const url = firstNavigableUrl(child as NavItem)
    if (url) return url
  }
  return undefined
}

function collectEntries(
  items: NavItem[],
  trail: string[] = [],
  out: SearchEntry[] = []
): SearchEntry[] {
  for (const item of items) {
    const children = 'items' in item ? item.items : undefined
    const url = firstNavigableUrl(item)
    if (!url) continue

    const path = [...trail, item.title]
    out.push({
      id: path.join('/'),
      titleKey: item.title,
      url,
      icon: item.icon,
      newWindow: 'newWindow' in item ? item.newWindow : undefined,
    })

    if (children?.length) {
      collectEntries(children as NavItem[], path, out)
    }
  }

  return out
}

/**
 * Flatten the sidebar navigation into the searchable entries used by the
 * global search palette, mirroring vben's `mapTree(menus)` traversal (groups
 * and leaves are both searchable).
 */
export function buildSearchEntries(
  groups: NavGroup[] = sidebarData.navGroups
): SearchEntry[] {
  return groups.reduce<SearchEntry[]>(
    (entries, group) => collectEntries(group.items, [], entries),
    []
  )
}

/** Characters that need escaping inside a regular expression. */
const REGEXP_SPECIAL_CHARS = new Set([
  '$',
  '(',
  ')',
  '*',
  '+',
  '.',
  '?',
  '[',
  '\\',
  ']',
  '^',
  '{',
  '|',
  '}',
])

/**
 * Build vben's fuzzy matcher: every character of the keyword is kept in order
 * and joined with `.*`, so "stac" matches "Stack" as well as "Settings Account".
 */
export function createFuzzyRegExp(keyword: string) {
  const pattern = [...keyword.toLowerCase()]
    .map((char) => (REGEXP_SPECIAL_CHARS.has(char) ? `\\${char}` : char))
    .join('.*')

  return new RegExp(`.*${pattern}.*`)
}
