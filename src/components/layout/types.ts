import { type LinkProps } from '@tanstack/react-router'
import { type Role } from '@/lib/access'

type User = {
  name: string
  email: string
  avatar: string
  /** Badge text next to the name, mirroring vben's `tagText`. */
  tagText?: string
}

export type Team = {
  name: string
  logo: React.ElementType
  plan: string
}

/** vben's `badgeType`: a coloured dot instead of the badge text. */
type NavBadgeType = 'dot' | 'text'

/** vben's `badgeVariants`, used for both the dot and the text chip colour. */
type NavBadgeVariant =
  | 'default'
  | 'destructive'
  | 'primary'
  | 'success'
  | 'warning'

type BaseNavItem = {
  title: string
  badge?: string
  /** Defaults to `text` when `badge` is set, matching vben. */
  badgeType?: NavBadgeType
  badgeVariants?: NavBadgeVariant
  icon?: React.ElementType
  /**
   * Roles allowed to see this entry, mirroring vben's `meta.authority`.
   * Omitted means every signed-in role can see it.
   */
  roles?: Role[]
  /**
   * Permission code required in `mixed` access mode. The code comes from the
   * backend in vben; here it is derived from the signed-in roles.
   */
  code?: string
  /**
   * vben's `meta.iframeSrc`: the menu renders an embedded page instead of an
   * in-app route, and the tabbar keeps one iframe alive per open tab.
   */
  iframeSrc?: string
  /** vben's `meta.hideInMenu`: routable, but missing from the menu. */
  hideInMenu?: boolean
  /**
   * vben's `meta.hideChildrenInMenu`: children stay routable while the menu
   * renders a single link to the first visible child.
   */
  hideChildrenInMenu?: boolean
  /** vben's `meta.hideInTab`: opening this route does not add a tab. */
  hideInTab?: boolean
  /** vben's `meta.hideInBreadcrumb`: skip this level in the breadcrumb. */
  hideInBreadcrumb?: boolean
  /** vben's `meta.affixTab`: the tab is pinned and cannot be closed. */
  affixTab?: boolean
  /** vben's `meta.activeIcon`: icon shown while the entry is active. */
  activeIcon?: React.ElementType
  /** vben's `meta.order`: menu sort order, ascending (default 0). */
  order?: number
  /** vben's `meta.maxNumOfOpenTab`: how many tabs of this route may stay open. */
  maxNumOfOpenTab?: number
  /** vben's `meta.ignoreAccess`: bypass the role / code checks for this entry. */
  ignoreAccess?: boolean
  /**
   * vben's `meta.menuVisibleWithForbidden`: the menu keeps the entry visible
   * (so the user can ask for the permission) while the page itself answers 403.
   */
  menuVisibleWithForbidden?: boolean
}

type NavLink = BaseNavItem & {
  url: LinkProps['to'] | (string & {})
  /** vben's `meta.openInNewWindow`: open the resolved link in a new window. */
  newWindow?: boolean
  items?: never
}

type NavCollapsible = BaseNavItem & {
  items: (BaseNavItem & { url: LinkProps['to'] | (string & {}) })[]
  url?: never
}

type NavItem = NavCollapsible | NavLink

type NavGroup = {
  title: string
  /** Roles allowed to see the whole group. Omitted means every role. */
  roles?: Role[]
  /** Permission code required in `mixed` access mode. */
  code?: string
  /** vben's `meta.order`: group sort order, ascending (default 0). */
  order?: number
  items: NavItem[]
}

type SidebarData = {
  user: User
  teams: Team[]
  navGroups: NavGroup[]
}

export type {
  NavBadgeType,
  NavBadgeVariant,
  SidebarData,
  NavGroup,
  NavItem,
  NavCollapsible,
  NavLink,
}
