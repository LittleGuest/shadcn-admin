import { describe, expect, it } from 'vitest'
import { convertBackendMenus, resolveMenuPath } from './menu-adapter'

describe('resolveMenuPath', () => {
  it('joins a relative child onto its parent', () => {
    expect(resolveMenuPath('/dashboard', 'analytics')).toBe(
      '/dashboard/analytics'
    )
    expect(resolveMenuPath('/', 'analytics')).toBe('/analytics')
    expect(resolveMenuPath('', 'analytics')).toBe('/analytics')
  })

  it('keeps absolute and external paths untouched', () => {
    expect(resolveMenuPath('/dashboard', '/workspace')).toBe('/workspace')
    expect(resolveMenuPath('/x', 'https://github.com/vbenjs')).toBe(
      'https://github.com/vbenjs'
    )
  })
})

describe('convertBackendMenus', () => {
  const nodes = [
    {
      name: 'General',
      path: '/general',
      meta: { title: 'nav.groups.general', order: 2 },
      children: [
        {
          name: 'Charts',
          path: '/charts',
          meta: { title: 'Charts', order: 2 },
        },
        {
          name: 'Home',
          path: '/',
          meta: {
            title: 'Home',
            icon: 'lucide:layout-dashboard',
            order: 1,
            affixTab: true,
          },
        },
        {
          name: 'Nested',
          path: '/nested',
          meta: { title: 'Nested' },
          children: [
            {
              name: 'NestedChild',
              path: 'child',
              meta: { title: 'Child', hideInTab: true },
            },
          ],
        },
      ],
    },
    {
      name: 'Loose',
      path: '/loose',
      meta: { title: 'Loose', hideSidebar: true },
    },
    {
      name: 'Hidden',
      path: '/hidden',
      meta: { title: 'Hidden', hideInMenu: true },
      children: [{ name: 'HiddenChild', path: '/hidden/child' }],
    },
  ]

  const groups = convertBackendMenus(nodes)

  it('turns root catalogs into groups and keeps their order', () => {
    expect(groups.map((group) => group.title)).toEqual([
      '',
      'nav.groups.general',
    ])
    expect(groups[1]?.order).toBe(2)
  })

  it('sorts items with meta.order and resolves their icons', () => {
    const titles = groups[1]?.items.map((item) => item.title)
    expect(titles).toEqual(['Nested', 'Home', 'Charts'])

    const home = groups[1]?.items[1]
    expect(home?.icon).toBeDefined()
    expect(home?.affixTab).toBe(true)
  })

  it('joins nested relative paths and carries the flags', () => {
    const nested = groups[1]?.items[0]
    const child = nested && 'items' in nested ? nested.items?.[0] : undefined
    expect(child?.url).toBe('/nested/child')
    expect(child?.name).toBe('NestedChild')
    expect(child?.hideInTab).toBe(true)
  })

  it('keeps the hideSidebar flag exposed by the backend', () => {
    const loose = groups[0]?.items[0]
    expect(loose).toMatchObject({ url: '/loose', hideSidebar: true })
  })

  it('drops a root marked hideInMenu', () => {
    const urls = groups.flatMap((group) =>
      group.items.flatMap((item) => ('url' in item ? [item.url] : []))
    )
    expect(urls).not.toContain('/hidden')
  })

  it('keeps a forbidden branch flagged instead of removing it', () => {
    const [group] = convertBackendMenus([
      {
        name: 'Settings',
        path: '/settings',
        meta: { title: 'Settings', menuVisibleWithForbidden: true },
      },
    ])
    expect(group?.items[0]).toMatchObject({
      url: '/settings',
      menuVisibleWithForbidden: true,
    })
  })

  it('ignores nodes without a path', () => {
    expect(convertBackendMenus([{ name: 'Broken', path: '' }])).toEqual([])
  })
})
