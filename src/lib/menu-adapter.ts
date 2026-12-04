import { type Role, isRole } from '@/lib/access'
import { type BackendMenuItem, type BackendMenuMeta } from '@/lib/menu-api'
import { resolveMenuIcon } from '@/lib/menu-icons'
import type { NavGroup, NavItem } from '@/components/layout/types'

/**
 * Convert the tree returned by `/menu/all` into the navigation model the layout
 * renders.
 *
 * This is the React counterpart of vben's `generateRoutesByBackend` +
 * `generateMenus`: the server owns names, paths and `meta`, the client only
 * maps `meta.icon` onto a component and turns `children` into menu branches.
 * Top-level catalogs become sidebar groups, which is this project's grouping
 * (vben renders the same catalogs as collapsible menu branches).
 */

/** Join a child path onto its parent, keeping absolute paths untouched. */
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
    // vben's `hideChildrenInMenu` on a catalog still needs one navigable link,
    // so the branch keeps its children in the tree and the menu renders the
    // first of them (`firstNavigableUrl` handles that downstream).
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

  // A root without children is a single page; it gets an untitled group so it
  // still appears in the sidebar without an invented section heading.
  return {
    title: '',
    roles: rolesOf(meta),
    order: meta.order,
    items: [toNavItem(node, path)],
  }
}

/**
 * Build the sidebar tree from a backend menu response. Root catalogs become
 * groups (`meta.hideInMenu` drops the whole branch), and every branch is sorted
 * with `meta.order` exactly like the frontend tree.
 */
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
