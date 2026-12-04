import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MenuRequestError } from '@/lib/menu-api'
import { useMenuStore } from './menu-store'

const MENU = [
  {
    name: 'General',
    path: '/general',
    meta: { title: 'nav.groups.general' },
    children: [{ name: 'Home', path: '/', meta: { title: 'Home' } }],
  },
]

function jsonResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response
}

describe('useMenuStore', () => {
  beforeEach(() => {
    useMenuStore.getState().reset()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    useMenuStore.getState().reset()
  })

  it('loads and caches the menu for a session', async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse({ code: 0, data: MENU, message: 'ok' })
    )
    vi.stubGlobal('fetch', fetchMock)

    const menus = await useMenuStore.getState().load('token-a')
    expect(menus.map((group) => group.title)).toEqual(['nav.groups.general'])

    // A second call for the same session is served from the cache.
    await useMenuStore.getState().load('token-a')
    expect(fetchMock).toHaveBeenCalledTimes(1)

    expect(useMenuStore.getState()).toMatchObject({
      status: 'ready',
      loadedFor: 'token-a',
      error: null,
    })
  })

  it('requests a new tree when the session changes', async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse({ code: 0, data: MENU, message: 'ok' })
    )
    vi.stubGlobal('fetch', fetchMock)

    await useMenuStore.getState().load('token-a')
    await useMenuStore.getState().load('token-b')
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(useMenuStore.getState().loadedFor).toBe('token-b')
  })

  it('drops the cache on reset', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ code: 0, data: MENU }))
    )

    await useMenuStore.getState().load('token-a')
    useMenuStore.getState().reset()

    expect(useMenuStore.getState()).toMatchObject({
      menus: [],
      status: 'idle',
      loadedFor: null,
    })
  })

  it('surfaces a failed request and keeps no stale menu', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ code: 500, message: 'boom' }, 500))
    )

    await expect(
      useMenuStore.getState().load('token-a')
    ).rejects.toBeInstanceOf(MenuRequestError)
    expect(useMenuStore.getState()).toMatchObject({
      status: 'error',
      loadedFor: null,
    })
    expect(useMenuStore.getState().error).toBeTruthy()
  })

  it('reports a 401 so the guard can send the user back to sign-in', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ code: 401 }, 401))
    )

    await expect(useMenuStore.getState().load('token-a')).rejects.toMatchObject(
      {
        status: 401,
      }
    )
  })

  it('retries with the last token after a failure', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ code: 500 }, 500))
      .mockResolvedValueOnce(jsonResponse({ code: 0, data: MENU }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(useMenuStore.getState().load('token-a')).rejects.toBeTruthy()
    await useMenuStore.getState().retry()

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(useMenuStore.getState().status).toBe('ready')
  })
})
