import { type Role, isRole } from '@/lib/access'
import { type BackendMenuItem, type BackendMenuMeta } from '@/lib/menu-api'
import { resolveMenuIcon } from '@/lib/menu-icons'
import type { NavGroup, NavItem } from '@/components/layout/types'

export function resolveMenuPath(parent: string, path: string): string {
  if (/^(https?:)?\/\//.test(path) || path.startsWith('/')) return path
  if (!parent || parent === '/') return `/${path}`
  return `${parent.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
}

function rolesOf(meta: BackendMenuMeta | undefined): Role[] | undefined {
  const roles = meta?.authority?.filter(isRole)
  return roles?.length ? roles : undefined
}

function toNavItem(node: BackendMenuItem, path: string): NavItem {
  const meta = node.meta ?? {}
  const base = {
    name: node.name,
    title: meta.title ?? node.name,
    icon: resolveMenuIcon(meta.icon),
    activeIcon: resolveMenuIcon(meta.activeIcon),
    roles: rolesOf(meta),
    badge: meta.badge,
    badgeType: meta.badgeType,
    badgeVariants: meta.badgeVariants,
    iframeSrc: meta.iframeSrc,
    hideInMenu: meta.hideInMenu,
    hideChildrenInMenu: meta.hideChildrenInMenu,
    hideSidebar: meta.hideSidebar,
    hideInTab: meta.hideInTab,
    hideInBreadcrumb: meta.hideInBreadcrumb,
    affixTab: meta.affixTab,
    maxNumOfOpenTab: meta.maxNumOfOpenTab,
    ignoreAccess: meta.ignoreAccess,
    menuVisibleWithForbidden: meta.menuVisibleWithForbidden,
    order: meta.order,
  }

  if (node.children?.length) {
    return {
      ...base,
      items: node.children.map((child) =>
        toNavItem(child, resolveMenuPath(path, child.path))
      ),
    } as NavItem
  }

  return { ...base, url: path } as NavItem
}

function sortByOrder<T extends { order?: number }>(items: T[]): T[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort(
      (a, b) => (a.item.order ?? 0) - (b.item.order ?? 0) || a.index - b.index
    )
    .map((entry) => entry.item)
}

function sortItems(items: NavItem[]): NavItem[] {
  return sortByOrder(
    items.map((item) =>
      'items' in item && item.items?.length
        ? ({ ...item, items: sortItems(item.items as NavItem[]) } as NavItem)
        : item
    )
  )
}

function toGroup(node: BackendMenuItem, path: string): NavGroup | undefined {
  const meta = node.meta ?? {}

  if (node.children?.length) {
    const items = node.children.map((child) =>
      toNavItem(child, resolveMenuPath(path, child.path))
    )

    return {
      title: meta.title ?? node.name,
      roles: rolesOf(meta),
      order: meta.order,
      items: sortItems(items),
    }
  }

  return {
    title: '',
    roles: rolesOf(meta),
    order: meta.order,
    items: [toNavItem(node, path)],
  }
}

export function convertBackendMenus(nodes: BackendMenuItem[]): NavGroup[] {
  const groups: NavGroup[] = []

  for (const node of nodes) {
    if (!node?.path) continue
    if (node.meta?.hideInMenu) continue

    const path = resolveMenuPath('', node.path)
    const group = toGroup(node, path)
    if (!group) continue
    if (!group.items.length) continue
    groups.push(group)
  }

  return sortByOrder(groups)
}
