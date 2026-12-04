import type { NavGroup, NavItem } from '@/components/layout/types'

/**
 * Role model for the demo access control, mirroring vben's `RoleEnum`
 * (`super` / `admin` / `user`). vben reads the roles from the signed-in user
 * and filters both the menu tree and the router on them.
 */
export const ROLES = ['super', 'admin', 'user'] as const

export type Role = (typeof ROLES)[number]

/**
 * vben's `app.accessMode`.
 *
 * - `frontend`: the local route table is filtered with the signed-in roles.
 * - `mixed`: the roles are checked, and entries carrying a permission code also
 *   need that code.
 * - `backend`: the menu (and therefore the routable surface) is whatever
 *   `/menu/all` returns; the client neither adds nor filters entries.
 */
export type AccessMode = 'frontend' | 'backend' | 'mixed'

/**
 * Demo permission codes. The values mirror vben's
 * `apps/backend-mock/utils/mock-data.ts` (`MOCK_CODES`), where `super` and
 * `admin` deliberately receive different code sets — the point of fine-grained
 * control is that roles and codes are not the same thing.
 */
export const ACCESS_CODES_BY_ROLE: Record<Role, readonly string[]> = {
  super: ['AC_100100', 'AC_100110', 'AC_100120', 'AC_100010'],
  admin: ['AC_100010', 'AC_100020', 'AC_100030'],
  user: ['AC_1000001', 'AC_1000002'],
}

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
 * vben's `hasAccessByCodes`: the user needs at least one of the required codes.
 * An empty requirement means the resource is public.
 */
export function hasCode(
  required: string | readonly string[] | undefined,
  granted: readonly string[]
): boolean {
  if (!required) return true
  const list = typeof required === 'string' ? [required] : required
  if (!list.length) return true
  return list.some((code) => granted.includes(code))
}

/** Permission codes handed to an account, derived from its roles (mock API). */
export function codesForRoles(roles: readonly string[]): string[] {
  const codes = new Set<string>()
  for (const role of roles) {
    if (!isRole(role)) continue
    for (const code of ACCESS_CODES_BY_ROLE[role]) codes.add(code)
  }
  return [...codes]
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

export type AccessContext = {
  /** Permission codes granted to the signed-in account. */
  codes?: readonly string[]
  /** When `mixed`, entries with a `code` also need that code. */
  mode?: AccessMode
}

function passesAccess(
  roles: readonly Role[] | undefined,
  code: string | undefined,
  granted: readonly string[],
  context: AccessContext
): boolean {
  // In `backend` mode the server already decided which entries exist, so the
  // client must not filter them again (vben only registers the returned routes).
  if (context.mode === 'backend') return true
  if (!hasRole(roles, granted)) return false
  if (context.mode === 'mixed' && !hasCode(code, context.codes ?? [])) {
    return false
  }
  return true
}

/** vben's `meta.order`: ascending, stable for entries that do not set it. */
function sortByOrder<T extends { order?: number }>(items: T[]): T[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort(
      (a, b) => (a.item.order ?? 0) - (b.item.order ?? 0) || a.index - b.index
    )
    .map((entry) => entry.item)
}

/** First in-app URL of a visible branch, used to flatten hidden children. */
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
    // vben's `meta.hideInMenu`: the route keeps working, the menu skips it.
    if (item.hideInMenu) continue
    // vben's `meta.ignoreAccess`: neither the menu filter nor the router guard
    // applies to this entry.
    if (
      !item.ignoreAccess &&
      !passesAccess(item.roles, item.code, granted, context)
    ) {
      continue
    }

    if ('items' in item && item.items?.length) {
      const children = filterItems(item.items as NavItem[], granted, context)
      // A parent without visible children disappears, like vben's access
      // filter dropping empty menu branches.
      if (!children.length) continue

      if (item.hideChildrenInMenu) {
        // vben renders one link to the parent's redirect (first child here)
        // while every child keeps its own route.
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

/** Drop the entries the signed-in account may not see (vben's `accessMenus`). */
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
  /** Length of the matched url, used to keep the most specific entry. */
  length: number
  roles: Role[] | undefined
  code: string | undefined
  /** vben's `meta.ignoreAccess` on the matched (or an ancestor) entry. */
  ignoreAccess?: boolean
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
  inheritedRoles: Role[] | undefined,
  inheritedCode: string | undefined,
  inheritedIgnoreAccess = false
): PathRequirement | undefined {
  let best: PathRequirement | undefined

  for (const item of items) {
    const roles = mergeRoles(inheritedRoles, item.roles)
    // A child inherits its parent's code when it does not declare its own.
    const code = item.code ?? inheritedCode
    // `ignoreAccess` covers the whole branch, like vben's route-level flag.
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

/**
 * Access required by `pathname`, resolved from the navigation tree the same way
 * vben resolves `meta.authority` for the matched route. Pages outside the menu
 * (profile, embedded docs, auth flows) are open to every signed-in user.
 */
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
  /** `missing` means the path is absent from the menu the server handed out. */
  status: MenuAccessStatus
  /** The matched menu url, absent when nothing matched. */
  url?: string
}

/**
 * vben's `backend` mode resolves access from the routes the API registered, not
 * from `meta.authority`: a path that is not in the returned tree does not exist
 * for this account (404), and a branch flagged `menuVisibleWithForbidden` stays
 * visible but answers 403.
 */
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
  // `backend` routes are the ones the menu returned: anything else is unknown.
  if (context.mode === 'backend') {
    return resolveMenuAccess(groups, pathname).status === 'ok'
  }

  const required = requiredAccessForPath(groups, pathname)
  // vben's `meta.ignoreAccess` skips the authority check for the whole branch.
  if (required.ignoreAccess) return true
  return passesAccess(required.roles, required.code, granted, context)
}

export type GuardRedirect =
  | { to: '/sign-in'; search: { redirect: string } }
  | { to: '/403' }
  /** `backend` mode: the path is not part of the menu, so it does not exist. */
  | { to: 'not-found' }

/**
 * vben's `router.beforeEach` equivalent: decide where a protected navigation
 * has to be sent before the route renders. `undefined` means "let it through".
 */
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
