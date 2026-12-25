import { describe, expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import type { NavGroup } from '@/components/layout/types'
import { useHideSidebar } from './use-hide-sidebar'

const state = vi.hoisted(() => ({
  pathname: '/hidden',
  groups: [] as NavGroup[],
}))

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    useLocation: (options?: {
      select?: (location: { pathname: string }) => unknown
    }) =>
      options?.select
        ? options.select({ pathname: state.pathname })
        : { pathname: state.pathname },
  }
})

vi.mock('./use-nav-groups', () => ({
  useNavGroups: () => state.groups,
}))

const groups: NavGroup[] = [
  {
    title: 'group.general',
    items: [
      { title: 'nav.hidden', url: '/hidden', hideSidebar: true },
      { title: 'nav.normal', url: '/normal' },
      {
        title: 'nav.parent',
        hideSidebar: true,
        items: [{ title: 'nav.child', url: '/parent/child' }],
      },
    ],
  },
]

describe('useHideSidebar', () => {
  it('is true when the matched route declares hideSidebar', async () => {
    state.pathname = '/hidden'
    state.groups = groups

    const { result } = await renderHook(() => useHideSidebar())

    expect(result.current).toBe(true)
  })

  it('inherits hideSidebar from a parent nav item for child paths', async () => {
    state.pathname = '/parent/child/42'
    state.groups = groups

    const { result } = await renderHook(() => useHideSidebar())

    expect(result.current).toBe(true)
  })

  it('is false for regular routes and paths outside the navigation tree', async () => {
    state.groups = groups

    state.pathname = '/normal'
    const normal = await renderHook(() => useHideSidebar())
    expect(normal.result.current).toBe(false)

    state.pathname = '/outside'
    const outside = await renderHook(() => useHideSidebar())
    expect(outside.result.current).toBe(false)
  })
})