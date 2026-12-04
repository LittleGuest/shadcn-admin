import { describe, expect, it } from 'vitest'
import { sidebarData } from '@/components/layout/data/sidebar-data'
import type { NavGroup } from '@/components/layout/types'
import {
  canAccessPath,
  filterNavGroups,
  hasRole,
  requiredRolesForPath,
  resolveGuardRedirect,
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
})
