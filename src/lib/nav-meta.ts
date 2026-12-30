import { sidebarData } from '@/components/layout/data/sidebar-data'
import type { NavGroup, NavItem } from '@/components/layout/types'

function normalizePath(path: string) {
  return path.length > 1 ? path.replace(/\/+$/, '') : path
}

export type NavMatch = {
  group: NavGroup
  chain: NavItem[]
  item: NavItem
}

function matchesUrl(url: string, pathname: string): boolean {
  const normalized = normalizePath(url.split('?')[0])
  const current = normalizePath(pathname)
  if (normalized === current) return true
  return normalized !== '/' && current.startsWith(`${normalized}/`)
}

function walk(
  groups: NavGroup[]
): Array<{ group: NavGroup; chain: NavItem[]; item: NavItem }> {
  const entries: Array<{ group: NavGroup; chain: NavItem[]; item: NavItem }> =
    []

  const visit = (group: NavGroup, items: NavItem[], parents: NavItem[]) => {
    for (const item of items) {
      const chain = [...parents, item]
      entries.push({ group, chain, item })
      if (item.items?.length) visit(group, item.items as NavItem[], chain)
    }
  }

  for (const group of groups) visit(group, group.items, [])
  return entries
}

export function findNavMatch(
  pathname: string,
  groups: NavGroup[] = sidebarData.navGroups
): NavMatch | undefined {
  let best: NavMatch | undefined
  let bestLength = -1

  for (const entry of walk(groups)) {
    const url = entry.item.url
    if (typeof url !== 'string' || !matchesUrl(url, pathname)) continue
    const length = url.length
    if (length > bestLength) {
      best = entry
      bestLength = length
    }
  }

  return best
}

export type NavMeta = {
  name?: string
  url?: string
  titleKey: string
  affixTab: boolean
  hideInTab: boolean
  hideSidebar: boolean
  maxNumOfOpenTab?: number
  ignoreAccess: boolean
}

export function getNavMeta(
  pathname: string,
  groups: NavGroup[] = sidebarData.navGroups
): NavMeta | undefined {
  const match = findNavMatch(pathname, groups)
  if (!match) return undefined

  return {
    name: match.item.name,
    url:
      typeof match.item.url === 'string'
        ? match.item.url.split('?')[0]
        : undefined,
    titleKey: match.item.title,
    affixTab: match.chain.some((item) => item.affixTab),
    hideInTab: match.chain.some((item) => item.hideInTab),
    hideSidebar: match.chain.some((item) => item.hideSidebar),
    maxNumOfOpenTab: match.item.maxNumOfOpenTab,
    ignoreAccess: match.chain.some((item) => item.ignoreAccess),
  }
}

export type AffixTab = {
  key: string
  path: string
  titleKey: string
  affix: true
}

export function collectAffixTabs(
  groups: NavGroup[] = sidebarData.navGroups
): AffixTab[] {
  const tabs: AffixTab[] = []
  const seen = new Set<string>()

  for (const entry of walk(groups)) {
    const { item } = entry
    if (!item.affixTab) continue
    const url = item.url
    if (typeof url !== 'string' || !url.startsWith('/')) continue
    if (seen.has(url)) continue
    seen.add(url)
    tabs.push({
      key: url,
      path: url,
      titleKey: item.title,
      affix: true,
    })
  }

  return tabs
}
