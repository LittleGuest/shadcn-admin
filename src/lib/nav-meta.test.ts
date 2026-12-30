import { describe, expect, it } from 'vitest'
import type { NavGroup } from '@/components/layout/types'
import { collectAffixTabs, findNavMatch, getNavMeta } from './nav-meta'

const demoGroups: NavGroup[] = [
  {
    title: 'group.one',
    items: [
      {
        title: 'nav.parent',
        hideInTab: true,
        hideSidebar: true,
        items: [
          { title: 'nav.child', url: '/parent/child' },
          { title: 'nav.other', url: '/other' },
        ],
      },
      {
        title: 'nav.affix',
        name: 'AffixDemo',
        url: '/affix',
        affixTab: true,
        maxNumOfOpenTab: 2,
        ignoreAccess: true,
      },
      {
        title: 'nav.limited',
        url: '/limited',
        maxNumOfOpenTab: 3,
      },
    ],
  },
]

describe('findNavMatch', () => {
  it('matches the most specific url', () => {
    expect(findNavMatch('/parent/child', demoGroups)?.item.url).toBe(
      '/parent/child'
    )
    expect(findNavMatch('/parent/child/42', demoGroups)?.item.url).toBe(
      '/parent/child'
    )
  })

  it('returns undefined outside the menu', () => {
    expect(findNavMatch('/not-in-menu', demoGroups)).toBeUndefined()
  })
})

describe('getNavMeta', () => {
  it('inherits hideInTab from the parent route', () => {
    expect(getNavMeta('/parent/child', demoGroups)?.hideInTab).toBe(true)
  })

  it('inherits hideSidebar from the parent route and keeps it off elsewhere', () => {
    expect(getNavMeta('/parent/child', demoGroups)?.hideSidebar).toBe(true)
    expect(getNavMeta('/parent/child/42', demoGroups)?.hideSidebar).toBe(true)
    expect(getNavMeta('/affix', demoGroups)?.hideSidebar).toBe(false)
    expect(getNavMeta('/about')?.hideSidebar).toBe(false)
  })

  it('reads affixTab, maxNumOfOpenTab and ignoreAccess from the entry', () => {
    const meta = getNavMeta('/affix', demoGroups)
    expect(meta).toMatchObject({
      name: 'AffixDemo',
      url: '/affix',
      affixTab: true,
      hideInTab: false,
      maxNumOfOpenTab: 2,
      ignoreAccess: true,
    })
  })

  it('uses the sidebar tree by default', () => {
    expect(getNavMeta('/about')?.hideInTab).toBe(true)
    expect(getNavMeta('/analytics')?.affixTab).toBe(true)
    expect(getNavMeta('/demos/access')?.maxNumOfOpenTab).toBe(3)
    expect(getNavMeta('/demos/access')?.name).toBe('AccessDemo')
  })
})

describe('collectAffixTabs', () => {
  it('collects pinned routes from the navigation tree', () => {
    expect(collectAffixTabs(demoGroups)).toEqual([
      {
        key: '/affix',
        path: '/affix',
        titleKey: 'nav.affix',
        affix: true,
      },
    ])
  })

  it('includes the pinned analytics route of this app', () => {
    const tabs = collectAffixTabs()
    expect(tabs.map((tab) => tab.key)).toContain('/analytics')
  })
})
