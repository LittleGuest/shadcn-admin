import type { NavGroup, NavItem } from '@/components/layout/types'

export const ROLES = ['super', 'admin', 'user'] as const

export type Role = (typeof ROLES)[number]

export type AccessMode = 'frontend' | 'backend' | 'mixed'

export const ACCESS_CODES_BY_ROLE: Record<Role, readonly string[]> = {
  super: ['AC_100100', 'AC_100110', 'AC_100120', 'AC_100010'],
  admin: ['AC_100010', 'AC_100020', 'AC_100030'],
  user: ['AC_1000001', 'AC_1000002'],
}

export function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value)
}

export function hasRole(
  required: readonly Role[] | undefined,
  granted: readonly string[]
): boolean {
  if (!required?.length) return true
  return required.some((role) => granted.includes(role))
}

export function hasCode(
  required: string | readonly string[] | undefined,
  granted: readonly string[]
): boolean {
  if (!required) return true
  const list = typeof required === 'string' ? [required] : required
  if (!list.length) return true
  return list.some((code) => granted.includes(code))
}

export function codesForRoles(roles: readonly string[]): string[] {
  const codes = new Set<string>()
  for (const role of roles) {
    if (!isRole(role)) continue
    for (const code of ACCESS_CODES_BY_ROLE[role]) codes.add(code)
  }
  return [...codes]
}

export function rolesForAccount(email: string): Role[] {
  const mailbox = email.trim().toLowerCase()
  if (mailbox.startsWith('super')) return ['super']
  if (mailbox.startsWith('admin')) return ['admin']
  return ['user']
}

export type AccessContext = {
  codes?: readonly string[]
  mode?: AccessMode
}

function passesAccess(
  roles: readonly Role[] | undefined,
  code: string | undefined,
  granted: readonly string[],
  context: AccessContext
): boolean {
  if (context.mode === 'backend') return true
  if (!hasRole(roles, granted)) return false
  if (context.mode === 'mixed' && !hasCode(code, context.codes ?? [])) {
    return false
  }
  return true
}

function sortByOrder<T extends { order?: number }>(items: T[]): T[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort(
      (a, b) => (a.item.order ?? 0) - (b.item.order ?? 0) || a.index - b.index
    )
    .map((entry) => entry.item)
}

function firstNavigableUrl(items: NavItem[]): string | undefined {
  for (const item of items) {
    if (item.url) return item.url
    if (item.items?.length) {
      const url = firstNavigableUrl(item.items as NavItem[])
      if (url) return url
    }
  }
  return undefined
}

function filterItems(
  items: NavItem[],
  granted: readonly string[],
  context: AccessContext
): NavItem[] {
  const visible: NavItem[] = []

  for (const item of items) {
    if (item.hideInMenu) continue
    if (
      !item.ignoreAccess &&
      !passesAccess(item.roles, item.code, granted, context)
    ) {
      continue
    }

    if ('items' in item && item.items?.length) {
      const children = filterItems(item.items as NavItem[], granted, context)
      if (!children.length) continue

      if (item.hideChildrenInMenu) {
        const url =
          ('url' in item ? item.url : undefined) ?? firstNavigableUrl(children)
        if (!url) continue
        const { items: _children, ...rest } = item
        visible.push({ ...rest, url } as NavItem)
        continue
      }

      visible.push({ ...item, items: sortByOrder(children) } as NavItem)
      continue
    }

    visible.push(item)
  }

  return sortByOrder(visible)
}

export function filterNavGroups(
  groups: NavGroup[],
  granted: readonly string[],
  context: AccessContext = {}
): NavGroup[] {
  const visible: NavGroup[] = []

  for (const group of groups) {
    if (!passesAccess(group.roles, group.code, granted, context)) continue
    const items = filterItems(group.items, granted, context)
    if (!items.length) continue
    visible.push({ ...group, items })
  }

  return sortByOrder(visible)
}

type PathRequirement = {
  length: number
  roles: Role[] | undefined
  code: string | undefined
  ignoreAccess?: boolean
}

function mergeRoles(
  parent: Role[] | undefined,
  own: Role[] | undefined
): Role[] | undefined {
  if (!parent?.length) return own
  if (!own?.length) return parent
  const intersection = parent.filter((role) => own.includes(role))
  return intersection.length ? intersection : own
}

function matchesPath(url: string, pathname: string): boolean {
  if (url === pathname) return true
  return url !== '/' && pathname.startsWith(`${url}/`)
}

function findRequirement(
  items: NavItem[],
  pathname: string,
  inheritedRoles: Role[] | undefined,
  inheritedCode: string | undefined,
  inheritedIgnoreAccess = false
): PathRequirement | undefined {
  let best: PathRequirement | undefined

  for (const item of items) {
    const roles = mergeRoles(inheritedRoles, item.roles)
    const code = item.code ?? inheritedCode
    const ignoreAccess = inheritedIgnoreAccess || !!item.ignoreAccess

    if ('items' in item && item.items?.length) {
      const nested = findRequirement(
        item.items as NavItem[],
        pathname,
        roles,
        code,
        ignoreAccess
      )
      if (nested && (!best || nested.length > best.length)) best = nested
      continue
    }

    const url = 'url' in item ? item.url : undefined
    if (typeof url !== 'string' || !matchesPath(url, pathname)) continue
    if (!best || url.length > best.length) {
      best = { length: url.length, roles, code, ignoreAccess }
    }
  }

  return best
}

export function requiredAccessForPath(
  groups: NavGroup[],
  pathname: string
): { roles?: Role[]; code?: string; ignoreAccess?: boolean } {
  let best: PathRequirement | undefined

  for (const group of groups) {
    const roles = mergeRoles(undefined, group.roles)
    const found = findRequirement(
      group.items,
      pathname,
      roles,
      group.code ?? undefined
    )
    if (found && (!best || found.length > best.length)) best = found
  }

  return {
    roles: best?.roles,
    code: best?.code,
    ignoreAccess: best?.ignoreAccess,
  }
}

export function requiredRolesForPath(
  groups: NavGroup[],
  pathname: string
): Role[] | undefined {
  return requiredAccessForPath(groups, pathname).roles
}

type MenuAccessStatus = 'ok' | 'forbidden' | 'missing'

type MenuAccess = {
  status: MenuAccessStatus
  url?: string
}

export function resolveMenuAccess(
  groups: NavGroup[],
  pathname: string
): MenuAccess {
  let best: { length: number; forbidden: boolean; url: string } | undefined

  const visit = (items: NavItem[], inheritedForbidden: boolean) => {
    for (const item of items) {
      const forbidden = inheritedForbidden || !!item.menuVisibleWithForbidden

      if ('items' in item && item.items?.length) {
        visit(item.items as NavItem[], forbidden)
        continue
      }

      const url = 'url' in item ? item.url : undefined
      if (typeof url !== 'string' || /^(https?:)?\/\//.test(url)) continue
      const path = url.split('?')[0]
      if (!matchesPath(path, pathname)) continue
      if (!best || path.length > best.length) {
        best = { length: path.length, forbidden, url: path }
      }
    }
  }

  for (const group of groups) visit(group.items, false)

  if (!best) return { status: 'missing' }
  return {
    status: best.forbidden ? 'forbidden' : 'ok',
    url: best.url,
  }
}

export function canAccessPath(
  groups: NavGroup[],
  pathname: string,
  granted: readonly string[],
  context: AccessContext = {}
): boolean {
  if (context.mode === 'backend') {
    return resolveMenuAccess(groups, pathname).status === 'ok'
  }

  const required = requiredAccessForPath(groups, pathname)
  if (required.ignoreAccess) return true
  return passesAccess(required.roles, required.code, granted, context)
}

export type GuardRedirect =
  | { to: '/sign-in'; search: { redirect: string } }
  | { to: '/403' }
  | { to: 'not-found' }

export function resolveGuardRedirect({
  accessToken,
  roles,
  codes,
  accessMode,
  pathname,
  href,
  groups,
}: {
  accessToken: string
  roles: readonly string[] | undefined
  codes?: readonly string[]
  accessMode?: AccessMode
  pathname: string
  href: string
  groups?: NavGroup[]
}): GuardRedirect | undefined {
  if (!accessToken || !roles?.length) {
    return { to: '/sign-in', search: { redirect: href } }
  }

  if (accessMode === 'backend') {
    const access = resolveMenuAccess(groups ?? [], pathname)
    if (access.status === 'missing') return { to: 'not-found' }
    if (access.status === 'forbidden') return { to: '/403' }
    return undefined
  }

  if (
    !canAccessPath(groups ?? [], pathname, roles, {
      codes,
      mode: accessMode,
    })
  ) {
    return { to: '/403' }
  }

  return undefined
}
