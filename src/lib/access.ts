import type { NavGroup, NavItem } from '@/components/layout/types'

/**
 * Role model for the demo access control, mirroring vben's `RoleEnum`
 * (`super` / `admin` / `user`). vben reads the roles from the signed-in user
 * and filters both the menu tree and the router on them.
 */
export const ROLES = ['super', 'admin', 'user'] as const

export type Role = (typeof ROLES)[number]

export function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value)
}

/**
 * vben's `meta.authority` check: an entry without `roles` is visible to every
 * signed-in user, otherwise the user needs at least one of the listed roles.
 */
export function hasRole(
  required: readonly Role[] | undefined,
  granted: readonly string[]
): boolean {
  if (!required?.length) return true
  return required.some((role) => granted.includes(role))
}

/**
 * Demo credential mapping: the mailbox prefix decides the role so the access
 * control can be exercised without a backend.
 */
export function rolesForAccount(email: string): Role[] {
  const mailbox = email.trim().toLowerCase()
  if (mailbox.startsWith('super')) return ['super']
  if (mailbox.startsWith('admin')) return ['admin']
  return ['user']
}

function filterItems(items: NavItem[], granted: readonly string[]): NavItem[] {
  const visible: NavItem[] = []

  for (const item of items) {
    if (!hasRole(item.roles, granted)) continue

    if ('items' in item && item.items?.length) {
      const children = filterItems(item.items as NavItem[], granted)
      // A parent without visible children disappears, like vben's access
      // filter dropping empty menu branches.
      if (!children.length) continue
      visible.push({ ...item, items: children } as NavItem)
      continue
    }

    visible.push(item)
  }

  return visible
}

/** Drop the entries the signed-in roles may not see (vben's `accessMenus`). */
export function filterNavGroups(
  groups: NavGroup[],
  granted: readonly string[]
): NavGroup[] {
  const visible: NavGroup[] = []

  for (const group of groups) {
    if (!hasRole(group.roles, granted)) continue
    const items = filterItems(group.items, granted)
    if (!items.length) continue
    visible.push({ ...group, items })
  }

  return visible
}

type PathRequirement = {
  /** Length of the matched url, used to keep the most specific entry. */
  length: number
  roles: Role[] | undefined
}

function mergeRoles(
  parent: Role[] | undefined,
  own: Role[] | undefined
): Role[] | undefined {
  if (!parent?.length) return own
  if (!own?.length) return parent
  // Nested entries need a role accepted by every level, so vben keeps only the
  // intersection of the parent and child authority lists.
  const intersection = parent.filter((role) => own.includes(role))
  return intersection.length ? intersection : own
}

function matchesPath(url: string, pathname: string): boolean {
  if (url === pathname) return true
  // `/settings/account` also matches an entry registered as `/settings`.
  return url !== '/' && pathname.startsWith(`${url}/`)
}

function findRequirement(
  items: NavItem[],
  pathname: string,
  inherited: Role[] | undefined
): PathRequirement | undefined {
  let best: PathRequirement | undefined

  for (const item of items) {
    const roles = mergeRoles(inherited, item.roles)

    if ('items' in item && item.items?.length) {
      const nested = findRequirement(item.items as NavItem[], pathname, roles)
      if (nested && (!best || nested.length > best.length)) best = nested
      continue
    }

    const url = 'url' in item ? item.url : undefined
    if (typeof url !== 'string' || !matchesPath(url, pathname)) continue
    if (!best || url.length > best.length) {
      best = { length: url.length, roles }
    }
  }

  return best
}

/**
 * Roles required to open `pathname`, resolved from the navigation tree the same
 * way vben resolves `meta.authority` for the matched route. Pages outside the
 * menu (profile, embedded docs, auth flows) are open to every signed-in user.
 */
export function requiredRolesForPath(
  groups: NavGroup[],
  pathname: string
): Role[] | undefined {
  let best: PathRequirement | undefined

  for (const group of groups) {
    const roles = mergeRoles(undefined, group.roles)
    const found = findRequirement(group.items, pathname, roles)
    if (found && (!best || found.length > best.length)) best = found
  }

  return best?.roles
}

export function canAccessPath(
  groups: NavGroup[],
  pathname: string,
  granted: readonly string[]
): boolean {
  return hasRole(requiredRolesForPath(groups, pathname), granted)
}

export type GuardRedirect =
  | { to: '/sign-in'; search: { redirect: string } }
  | { to: '/403' }

/**
 * vben's `router.beforeEach` equivalent: decide where a protected navigation
 * has to be sent before the route renders. `undefined` means "let it through".
 */
export function resolveGuardRedirect({
  accessToken,
  roles,
  pathname,
  href,
  groups,
}: {
  accessToken: string
  roles: readonly string[] | undefined
  pathname: string
  href: string
  groups?: NavGroup[]
}): GuardRedirect | undefined {
  if (!accessToken || !roles?.length) {
    return { to: '/sign-in', search: { redirect: href } }
  }

  if (!canAccessPath(groups ?? [], pathname, roles)) {
    return { to: '/403' }
  }

  return undefined
}
