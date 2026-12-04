import { describe, expect, it } from 'vitest'
import { sidebarData } from '@/components/layout/data/sidebar-data'
import type { NavGroup } from '@/components/layout/types'
import {
  ACCESS_CODES_BY_ROLE,
  canAccessPath,
  codesForRoles,
  filterNavGroups,
  hasCode,
  hasRole,
  requiredAccessForPath,
  requiredRolesForPath,
  resolveGuardRedirect,
  resolveMenuAccess,
  rolesForAccount,
} from './access'

const groups = sidebarData.navGroups

function groupTitles(role: string[]) {
  return filterNavGroups(groups, role).map((group) => group.title)
}

function itemUrls(role: string[]) {
  return filterNavGroups(groups, role).flatMap((group) =>
    group.items.flatMap((item) => {
      if ('url' in item && typeof item.url === 'string') return [item.url]
      return (item.items ?? []).map((sub) => sub.url)
    })
  )
}

describe('rolesForAccount', () => {
  it('maps the mailbox prefix to a demo role', () => {
    expect(rolesForAccount('super@example.com')).toEqual(['super'])
    expect(rolesForAccount('admin@example.com')).toEqual(['admin'])
    expect(rolesForAccount('someone@example.com')).toEqual(['user'])
  })
})

describe('hasRole', () => {
  it('treats an entry without roles as public', () => {
    expect(hasRole(undefined, [])).toBe(true)
    expect(hasRole([], ['user'])).toBe(true)
  })

  it('needs at least one of the listed roles', () => {
    expect(hasRole(['admin', 'super'], ['admin'])).toBe(true)
    expect(hasRole(['admin', 'super'], ['user'])).toBe(false)
  })
})

describe('permission codes', () => {
  it('derives the mock codes from the roles', () => {
    expect(codesForRoles(['super'])).toEqual(ACCESS_CODES_BY_ROLE.super)
    expect(codesForRoles(['admin'])).toEqual(ACCESS_CODES_BY_ROLE.admin)
    // Unknown roles contribute nothing, duplicates are dropped.
    expect(codesForRoles(['user', 'guest', 'user'])).toEqual(
      ACCESS_CODES_BY_ROLE.user
    )
  })

  it('checks codes like vben hasAccessByCodes', () => {
    expect(hasCode('AC_100010', ACCESS_CODES_BY_ROLE.admin)).toBe(true)
    expect(hasCode('AC_100100', ACCESS_CODES_BY_ROLE.admin)).toBe(false)
    expect(hasCode(['AC_9', 'AC_100020'], ACCESS_CODES_BY_ROLE.admin)).toBe(
      true
    )
    expect(hasCode(undefined, [])).toBe(true)
  })
})

describe('filterNavGroups', () => {
  it('shows every group to the super role', () => {
    expect(groupTitles(['super'])).toEqual(groups.map((group) => group.title))
  })

  it('hides the demo area and the settings branch from admin', () => {
    const titles = groupTitles(['admin'])
    expect(titles).not.toContain('nav.groups.demos')
    expect(titles).toContain('nav.groups.other')
    expect(itemUrls(['admin'])).toContain('/users')
    expect(itemUrls(['admin'])).not.toContain('/settings')
  })

  it('hides restricted items from the user role and prunes empty parents', () => {
    const urls = itemUrls(['user'])
    expect(urls).toContain('/analytics')
    expect(urls).not.toContain('/users')
    expect(urls).not.toContain('/settings')
    // No empty branch survives the filter.
    const other = filterNavGroups(groups, ['user']).find(
      (group) => group.title === 'nav.groups.other'
    )
    expect(other?.items.length).toBeGreaterThan(0)
  })

  it('drops a parent whose children are all filtered out', () => {
    const tree: NavGroup[] = [
      {
        title: 'root',
        items: [
          {
            title: 'admin only',
            roles: ['admin'],
            items: [{ title: 'secret', url: '/secret' }],
          },
        ],
      },
    ]

    expect(filterNavGroups(tree, ['user'])).toEqual([])
    expect(filterNavGroups(tree, ['admin'])[0].items).toHaveLength(1)
  })
})

describe('requiredRolesForPath', () => {
  it('returns undefined for unrestricted pages', () => {
    expect(requiredRolesForPath(groups, '/dashboard')).toBeUndefined()
  })

  it('resolves item restrictions', () => {
    expect(requiredRolesForPath(groups, '/users')).toEqual(['admin', 'super'])
  })

  it('inherits the parent restriction for nested pages', () => {
    expect(requiredRolesForPath(groups, '/settings')).toEqual(['super'])
    expect(requiredRolesForPath(groups, '/settings/account')).toEqual(['super'])
  })

  it('keeps the most specific match', () => {
    const tree: NavGroup[] = [
      {
        title: 'root',
        items: [
          { title: 'settings', url: '/settings', roles: ['super'] },
          { title: 'profile', url: '/settings/profile', roles: ['user'] },
        ],
      },
    ]

    expect(requiredRolesForPath(tree, '/settings/profile')).toEqual(['user'])
    expect(requiredRolesForPath(tree, '/settings/account')).toEqual(['super'])
  })
})

describe('canAccessPath', () => {
  it('blocks a user from the users page but not the dashboard', () => {
    expect(canAccessPath(groups, '/users', ['user'])).toBe(false)
    expect(canAccessPath(groups, '/dashboard', ['user'])).toBe(true)
  })

  it('lets an admin into the users page but not into settings', () => {
    expect(canAccessPath(groups, '/users', ['admin'])).toBe(true)
    expect(canAccessPath(groups, '/settings', ['admin'])).toBe(false)
  })
})

describe('mixed access mode', () => {
  const tree: NavGroup[] = [
    {
      title: 'root',
      items: [
        { title: 'plain', url: '/plain' },
        { title: 'coded', url: '/coded', code: 'AC_100100' },
      ],
    },
  ]

  const visibleUrls = (role: string[], mode: 'frontend' | 'mixed') =>
    filterNavGroups(tree, role, {
      codes: codesForRoles(role),
      mode,
    }).flatMap((group) =>
      group.items.map((item) => ('url' in item ? item.url : ''))
    )

  it('ignores codes in frontend mode', () => {
    expect(visibleUrls(['admin'], 'frontend')).toContain('/coded')
  })

  it('drops coded entries the account has no code for in mixed mode', () => {
    // `super` holds AC_100100, `admin` does not.
    expect(visibleUrls(['super'], 'mixed')).toContain('/coded')
    expect(visibleUrls(['admin'], 'mixed')).not.toContain('/coded')
    expect(visibleUrls(['admin'], 'mixed')).toContain('/plain')
  })

  it('requires the code on the matched route in mixed mode', () => {
    expect(
      canAccessPath(tree, '/coded', ['admin'], {
        mode: 'mixed',
        codes: codesForRoles(['admin']),
      })
    ).toBe(false)
    expect(
      canAccessPath(tree, '/coded', ['super'], {
        mode: 'mixed',
        codes: codesForRoles(['super']),
      })
    ).toBe(true)
    expect(canAccessPath(tree, '/coded', ['admin'])).toBe(true)
  })

  it('exposes the code of the access demo menu entry', () => {
    expect(requiredAccessForPath(groups, '/demos/access').code).toBe(
      'AC_100100'
    )
  })
})

describe('resolveGuardRedirect', () => {
  const base = {
    pathname: '/dashboard',
    href: 'http://localhost:5173/dashboard',
    groups,
  }

  it('sends an anonymous visitor to sign-in with the target remembered', () => {
    expect(
      resolveGuardRedirect({ ...base, accessToken: '', roles: undefined })
    ).toEqual({
      to: '/sign-in',
      search: { redirect: 'http://localhost:5173/dashboard' },
    })
  })

  it('sends a token without roles (lost session) to sign-in', () => {
    expect(
      resolveGuardRedirect({
        ...base,
        accessToken: 'token',
        roles: undefined,
      })
    ).toEqual({
      to: '/sign-in',
      search: { redirect: 'http://localhost:5173/dashboard' },
    })
  })

  it('lets the role through to an allowed page', () => {
    expect(
      resolveGuardRedirect({
        ...base,
        accessToken: 'token',
        roles: ['user'],
      })
    ).toBeUndefined()
  })

  it('redirects a role that may not open the page to 403', () => {
    expect(
      resolveGuardRedirect({
        ...base,
        pathname: '/settings',
        href: 'http://localhost:5173/settings',
        accessToken: 'token',
        roles: ['user'],
      })
    ).toEqual({ to: '/403' })
  })

  it('redirects to 403 when mixed mode lacks the route code', () => {
    expect(
      resolveGuardRedirect({
        ...base,
        pathname: '/demos/access',
        href: 'http://localhost:5173/demos/access',
        accessToken: 'token',
        roles: ['admin'],
        codes: codesForRoles(['admin']),
        accessMode: 'mixed',
      })
    ).toEqual({ to: '/403' })

    expect(
      resolveGuardRedirect({
        ...base,
        pathname: '/demos/access',
        href: 'http://localhost:5173/demos/access',
        accessToken: 'token',
        roles: ['super'],
        codes: codesForRoles(['super']),
        accessMode: 'mixed',
      })
    ).toBeUndefined()
  })
})

describe('menu meta', () => {
  it('drops entries marked hideInMenu', () => {
    expect(itemUrls(['super'])).not.toContain('/profile')
  })
  it('flattens hideChildrenInMenu into a link to the first child', () => {
    const clerk = filterNavGroups(groups, ['user'])
      .flatMap((group) => group.items)
      .find((item) => item.title === 'nav.items.securedByClerk')

    expect(clerk).toMatchObject({ url: '/clerk/sign-in' })
    expect(clerk?.items).toBeUndefined()
  })

  it('sorts items by meta.order', () => {
    const demos = filterNavGroups(groups, ['super']).find(
      (group) => group.title === 'nav.groups.demos'
    )
    expect(demos?.items.map((item) => item.title)[0]).toBe(
      'nav.items.vbenProject'
    )
  })

  it('lets ignoreAccess bypass the inherited roles for the route', () => {
    // Account settings sit inside the super-only group but declare ignoreAccess.
    expect(canAccessPath(groups, '/settings/account', ['user'])).toBe(true)
    expect(canAccessPath(groups, '/settings', ['user'])).toBe(false)
    expect(
      requiredAccessForPath(groups, '/settings/account').ignoreAccess
    ).toBe(true)
  })

  it('still hides the ignoring entry when its group is filtered out', () => {
    expect(itemUrls(['user'])).not.toContain('/settings/account')
  })

  it('keeps the ignoreAccess flag on the matched route only', () => {
    expect(
      requiredAccessForPath(groups, '/settings/display').ignoreAccess
    ).toBe(false)
  })
})

describe('backend access mode', () => {
  // What `/menu/all` might return for a regular account: a partial tree, one
  // branch that is visible but forbidden, and a role hint the client ignores.
  const backendTree: NavGroup[] = [
    {
      title: 'nav.groups.general',
      items: [
        { title: 'nav.items.dashboard', url: '/' },
        { title: 'nav.items.workspace', url: '/workspace' },
        {
          title: 'nav.items.users',
          url: '/users',
          roles: ['super'],
        },
      ],
    },
    {
      title: 'nav.items.settings',
      items: [
        {
          title: 'nav.items.settings',
          url: '/settings',
          menuVisibleWithForbidden: true,
        },
      ],
    },
  ]

  it('resolves a path that is part of the returned menu', () => {
    expect(resolveMenuAccess(backendTree, '/workspace')).toEqual({
      status: 'ok',
      url: '/workspace',
    })
    expect(
      canAccessPath(backendTree, '/workspace', ['user'], { mode: 'backend' })
    ).toBe(true)
  })

  it('treats a path outside the menu as missing', () => {
    expect(resolveMenuAccess(backendTree, '/apps').status).toBe('missing')
    expect(
      canAccessPath(backendTree, '/apps', ['super'], { mode: 'backend' })
    ).toBe(false)
  })

  it('keeps a menuVisibleWithForbidden branch visible but 403', () => {
    expect(resolveMenuAccess(backendTree, '/settings').status).toBe('forbidden')
    expect(
      resolveGuardRedirect({
        accessToken: 'token',
        roles: ['admin'],
        accessMode: 'backend',
        pathname: '/settings',
        href: 'http://localhost:5173/settings',
        groups: backendTree,
      })
    ).toEqual({ to: '/403' })
  })

  it('does not re-filter roles: the server already decided', () => {
    // The `/users` entry still carries `roles: ['super']`, but backend mode
    // renders and allows whatever the menu contains.
    expect(
      resolveGuardRedirect({
        accessToken: 'token',
        roles: ['user'],
        accessMode: 'backend',
        pathname: '/users',
        href: 'http://localhost:5173/users',
        groups: backendTree,
      })
    ).toBeUndefined()
    expect(
      filterNavGroups(backendTree, ['user'], { mode: 'backend' }).flatMap(
        (group) => group.items.map((item) => item.title)
      )
    ).toContain('nav.items.users')
  })

  it('reports a missing route as not-found instead of 403', () => {
    expect(
      resolveGuardRedirect({
        accessToken: 'token',
        roles: ['user'],
        accessMode: 'backend',
        pathname: '/demos/ant-design',
        href: 'http://localhost:5173/demos/ant-design',
        groups: backendTree,
      })
    ).toEqual({ to: 'not-found' })
  })
})
