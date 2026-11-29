import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import {
  DEFAULT_APP_PREFERENCES,
  useAppPreferenceStore,
} from '@/stores/app-preference-store'
import { APP_NAME, DynamicTitle } from './dynamic-title'

const rootRoute = createRootRoute({ component: DynamicTitle })
const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: () => null,
})
const usersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/users',
  component: () => null,
})
const routeTree = rootRoute.addChildren([homeRoute, usersRoute])

function createTestRouter(initialEntry: string) {
  return createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [initialEntry] }),
  })
}

describe('DynamicTitle', () => {
  beforeEach(() => {
    localStorage.removeItem('app-preference-storage')
    useAppPreferenceStore.setState({ ...DEFAULT_APP_PREFERENCES })
  })

  afterEach(() => {
    document.title = APP_NAME
  })

  it('appends the app name to the active route title', async () => {
    await render(<RouterProvider router={createTestRouter('/')} />)

    await vi.waitFor(() =>
      expect(document.title).toBe('Dashboard - Shadcn Admin')
    )
  })

  it('resolves titles from the sidebar navigation tree', async () => {
    await render(<RouterProvider router={createTestRouter('/users')} />)

    await vi.waitFor(() => expect(document.title).toBe('Users - Shadcn Admin'))
  })

  it('keeps the static title while dynamic title is disabled', async () => {
    useAppPreferenceStore.setState({ dynamicTitle: false })

    await render(<RouterProvider router={createTestRouter('/users')} />)

    await vi.waitFor(() => expect(document.title).toBe(APP_NAME))
  })
})
