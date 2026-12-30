import { beforeEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_TABBAR_PREFERENCES,
  useTabbarPreferenceStore,
} from './tabbar-preference-store'
import { ANALYTICS_TAB, HOME_TAB, useTabbarStore } from './tabbar-store'

function resetStore() {
  localStorage.removeItem('tabbar-storage')
  useTabbarStore.setState({
    tabs: [HOME_TAB],
    visitHistory: [],
    contentMaximized: false,
    refreshToken: 0,
  })
  useTabbarPreferenceStore.setState({ ...DEFAULT_TABBAR_PREFERENCES })
}

describe('useTabbarStore', () => {
  beforeEach(resetStore)

  it('adds tabs and updates existing ones without duplicating', () => {
    const { addTab } = useTabbarStore.getState()

    addTab({ key: '/tasks', path: '/tasks', titleKey: 'nav.items.tasks' })
    addTab({ key: '/tasks', path: '/tasks', titleKey: 'nav.items.tasks' })

    expect(useTabbarStore.getState().tabs).toEqual([
      HOME_TAB,
      { key: '/tasks', path: '/tasks', titleKey: 'nav.items.tasks' },
    ])
  })

  it('activates the neighbouring tab when closing the active one', () => {
    const { addTab, closeTab } = useTabbarStore.getState()
    addTab({ key: '/tasks', path: '/tasks' })
    addTab({ key: '/apps', path: '/apps' })

    expect(closeTab('/tasks')).toBe('/apps')
    expect(useTabbarStore.getState().tabs.map((tab) => tab.key)).toEqual([
      '/',
      '/apps',
    ])
  })

  it('never closes affix tabs', () => {
    const { closeTab } = useTabbarStore.getState()

    expect(closeTab('/')).toBeUndefined()
    expect(useTabbarStore.getState().tabs).toEqual([HOME_TAB])
  })

  it('closes other, left and right tabs while keeping affix tabs', () => {
    const state = useTabbarStore.getState()
    state.addTab({ key: '/tasks', path: '/tasks' })
    state.addTab({ key: '/apps', path: '/apps' })
    state.addTab({ key: '/chats', path: '/chats' })
    state.togglePin('/tasks')

    useTabbarStore.getState().closeRight('/apps')
    expect(useTabbarStore.getState().tabs.map((tab) => tab.key)).toEqual([
      '/',
      '/tasks',
      '/apps',
    ])

    state.addTab({ key: '/chats', path: '/chats' })
    useTabbarStore.getState().closeLeft('/chats')
    expect(useTabbarStore.getState().tabs.map((tab) => tab.key)).toEqual([
      '/',
      '/tasks',
      '/chats',
    ])

    useTabbarStore.getState().closeOthers('/chats')
    expect(useTabbarStore.getState().tabs.map((tab) => tab.key)).toEqual([
      '/',
      '/tasks',
      '/chats',
    ])
  })

  it('closes all closable tabs and returns the affix tab key', () => {
    const { addTab, closeAll } = useTabbarStore.getState()
    addTab({ key: '/tasks', path: '/tasks' })
    addTab({ key: '/apps', path: '/apps' })

    expect(closeAll()).toBe('/')
    expect(useTabbarStore.getState().tabs).toEqual([HOME_TAB])
  })

  it('moves a tab to the drop position when reordering', () => {
    const { addTab } = useTabbarStore.getState()
    addTab({ key: '/tasks', path: '/tasks' })
    addTab({ key: '/apps', path: '/apps' })
    addTab({ key: '/chats', path: '/chats' })

    useTabbarStore.getState().sortTabs('/chats', '/')

    expect(useTabbarStore.getState().tabs.map((tab) => tab.key)).toEqual([
      '/chats',
      '/',
      '/tasks',
      '/apps',
    ])

    useTabbarStore.getState().sortTabs('/chats', '/apps')

    expect(useTabbarStore.getState().tabs.map((tab) => tab.key)).toEqual([
      '/',
      '/tasks',
      '/apps',
      '/chats',
    ])
  })

  it('toggles pin state, maximizes content and bumps the refresh token', () => {
    const state = useTabbarStore.getState()
    state.addTab({ key: '/tasks', path: '/tasks' })

    state.togglePin('/tasks')
    expect(useTabbarStore.getState().tabs[1].affix).toBe(true)

    useTabbarStore.getState().togglePin('/tasks')
    expect(useTabbarStore.getState().tabs[1].affix).toBe(false)

    useTabbarStore.getState().setContentMaximized(true)
    expect(useTabbarStore.getState().contentMaximized).toBe(true)

    useTabbarStore.getState().refresh()
    expect(useTabbarStore.getState().refreshToken).toBe(1)
  })

  it('returns to the previously visited tab when closing the active one', () => {
    const { addTab } = useTabbarStore.getState()
    addTab({ key: '/tasks', path: '/tasks' })
    addTab({ key: '/apps', path: '/apps' })
    addTab({ key: '/chats', path: '/chats' })
    addTab({ key: '/tasks', path: '/tasks' })

    expect(useTabbarStore.getState().closeTab('/tasks')).toBe('/chats')
    expect(useTabbarStore.getState().tabs.map((tab) => tab.key)).toEqual([
      '/',
      '/apps',
      '/chats',
    ])
  })

  it('falls back to the neighbouring tab when visit history is disabled', () => {
    useTabbarPreferenceStore.setState({ visitHistory: false })

    const { addTab } = useTabbarStore.getState()
    addTab({ key: '/tasks', path: '/tasks' })
    addTab({ key: '/apps', path: '/apps' })
    addTab({ key: '/chats', path: '/chats' })
    addTab({ key: '/tasks', path: '/tasks' })

    expect(useTabbarStore.getState().closeTab('/tasks')).toBe('/apps')
  })

  it('initializes the affix analytics tab once and keeps it pinned', () => {
    const { addTab, initAffixTabs, togglePin } = useTabbarStore.getState()
    addTab({ key: '/tasks', path: '/tasks' })

    initAffixTabs()
    expect(useTabbarStore.getState().tabs).toEqual([
      HOME_TAB,
      ANALYTICS_TAB,
      { key: '/tasks', path: '/tasks' },
    ])

    initAffixTabs()
    expect(useTabbarStore.getState().tabs.map((tab) => tab.key)).toEqual([
      '/',
      '/analytics',
      '/tasks',
    ])

    togglePin('/analytics')
    initAffixTabs()
    expect(
      useTabbarStore.getState().tabs.find((tab) => tab.key === '/analytics')
        ?.affix
    ).toBe(false)
  })

  it('moves a pinned tab into the leading affix group', () => {
    const { addTab, togglePin } = useTabbarStore.getState()
    addTab({ key: '/tasks', path: '/tasks' })
    addTab({ key: '/apps', path: '/apps' })
    addTab({ key: '/chats', path: '/chats' })

    togglePin('/chats')
    expect(useTabbarStore.getState().tabs.map((tab) => tab.key)).toEqual([
      '/',
      '/chats',
      '/tasks',
      '/apps',
    ])
    expect(
      useTabbarStore.getState().tabs.find((tab) => tab.key === '/chats')?.affix
    ).toBe(true)

    togglePin('/chats')
    expect(useTabbarStore.getState().tabs.map((tab) => tab.key)).toEqual([
      '/',
      '/chats',
      '/tasks',
      '/apps',
    ])
    expect(
      useTabbarStore.getState().tabs.find((tab) => tab.key === '/chats')?.affix
    ).toBe(false)
  })

  it('pins a tab below the existing affix tabs', () => {
    const { addTab, initAffixTabs, togglePin } = useTabbarStore.getState()
    addTab({ key: '/tasks', path: '/tasks' })
    initAffixTabs()

    togglePin('/tasks')
    expect(useTabbarStore.getState().tabs.map((tab) => tab.key)).toEqual([
      '/',
      '/analytics',
      '/tasks',
    ])
    expect(useTabbarStore.getState().tabs[2].affix).toBe(true)
  })

  it('closes the oldest non-affix tab when reaching the max open count', () => {
    useTabbarPreferenceStore.setState({ maxCount: 3 })

    const { addTab } = useTabbarStore.getState()
    addTab({ key: '/tasks', path: '/tasks' })
    addTab({ key: '/apps', path: '/apps' })
    addTab({ key: '/chats', path: '/chats' })

    expect(useTabbarStore.getState().tabs.map((tab) => tab.key)).toEqual([
      '/',
      '/apps',
      '/chats',
    ])
  })

  it('keeps at most maxNumOfOpenTab tabs of the same route', () => {
    const { addTab } = useTabbarStore.getState()

    for (const detail of [1, 2, 3, 4]) {
      addTab({
        key: `/demos/access?detail=${detail}`,
        path: '/demos/access',
        routeKey: '/demos/access',
        maxNumOfOpenTab: 3,
      })
    }

    expect(useTabbarStore.getState().tabs.map((tab) => tab.key)).toEqual([
      '/',
      '/demos/access?detail=2',
      '/demos/access?detail=3',
      '/demos/access?detail=4',
    ])
  })

  it('closes the first opened tab of the same route, matching vben', () => {
    const { addTab, initAffixTabs } = useTabbarStore.getState()
    initAffixTabs()

    addTab({
      key: '/demos/access?detail=1',
      path: '/demos/access',
      routeKey: 'AccessDemo',
      affix: true,
      maxNumOfOpenTab: 1,
    })
    addTab({
      key: '/demos/access?detail=2',
      path: '/demos/access',
      routeKey: 'AccessDemo',
      maxNumOfOpenTab: 1,
    })

    const keys = useTabbarStore.getState().tabs.map((tab) => tab.key)
    expect(keys).toContain('/analytics')
    expect(keys).not.toContain('/demos/access?detail=1')
    expect(keys).toContain('/demos/access?detail=2')
  })

  it('skips the maxCount check when maxNumOfOpenTab closes a tab', () => {
    useTabbarPreferenceStore.setState({ maxCount: 2 })

    const { addTab } = useTabbarStore.getState()
    addTab({
      key: '/demos/access?detail=1',
      path: '/demos/access',
      routeKey: 'AccessDemo',
      maxNumOfOpenTab: 1,
    })
    addTab({
      key: '/demos/access?detail=2',
      path: '/demos/access',
      routeKey: 'AccessDemo',
      maxNumOfOpenTab: 1,
    })

    expect(useTabbarStore.getState().tabs.map((tab) => tab.key)).toEqual([
      '/',
      '/demos/access?detail=2',
    ])
  })
})
