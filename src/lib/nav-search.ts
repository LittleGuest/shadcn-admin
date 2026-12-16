import type { ElementType } from 'react'
import type { LinkProps } from '@tanstack/react-router'
import { sidebarData } from '@/components/layout/data/sidebar-data'
import type { NavGroup, NavItem } from '@/components/layout/types'

export type SearchEntryUrl = LinkProps['to'] | (string & {})

export type SearchEntry = {
  id: string
  titleKey: string
  url: SearchEntryUrl
  icon?: ElementType
  newWindow?: boolean
}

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

export function buildSearchEntries(
  groups: NavGroup[] = sidebarData.navGroups
): SearchEntry[] {
  return groups.reduce<SearchEntry[]>(
    (entries, group) => collectEntries(group.items, [], entries),
    []
  )
}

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

export function createFuzzyRegExp(keyword: string) {
  const pattern = [...keyword.toLowerCase()]
    .map((char) => (REGEXP_SPECIAL_CHARS.has(char) ? `\\${char}` : char))
    .join('.*')

  return new RegExp(`.*${pattern}.*`)
}
