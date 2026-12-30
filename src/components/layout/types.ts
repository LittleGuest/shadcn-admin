import { type LinkProps } from '@tanstack/react-router'
import { type Role } from '@/lib/access'

type User = {
  name: string
  email: string
  avatar: string
  tagText?: string
}

export type Team = {
  name: string
  logo: React.ElementType
  plan: string
}

type NavBadgeType = 'dot' | 'text'

type NavBadgeVariant =
  | 'default'
  | 'destructive'
  | 'primary'
  | 'success'
  | 'warning'

type BaseNavItem = {
  /** 路由名称，对应 vben 路由记录的 name（后端菜单的 name 字段） */
  name?: string
  title: string
  badge?: string
  badgeType?: NavBadgeType
  badgeVariants?: NavBadgeVariant
  icon?: React.ElementType
  roles?: Role[]
  code?: string
  iframeSrc?: string
  hideInMenu?: boolean
  hideChildrenInMenu?: boolean
  hideSidebar?: boolean
  hideInTab?: boolean
  hideInBreadcrumb?: boolean
  affixTab?: boolean
  activeIcon?: React.ElementType
  order?: number
  maxNumOfOpenTab?: number
  ignoreAccess?: boolean
  menuVisibleWithForbidden?: boolean
}

type NavLink = BaseNavItem & {
  url: LinkProps['to'] | (string & {})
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
  roles?: Role[]
  code?: string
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
