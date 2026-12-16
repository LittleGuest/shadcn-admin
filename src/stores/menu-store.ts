import { create } from 'zustand'
import { useAuthStore } from '@/stores/auth-store'
import { convertBackendMenus } from '@/lib/menu-adapter'
import { fetchMenus } from '@/lib/menu-api'
import type { NavGroup } from '@/components/layout/types'


type MenuStatus = 'idle' | 'loading' | 'ready' | 'error'

type LoadOptions = { force?: boolean }

interface MenuState {
  menus: NavGroup[]
  status: MenuStatus
  error: string | null
  loadedFor: string | null
  token: string | null
  load: (accessToken: string, options?: LoadOptions) => Promise<NavGroup[]>
  retry: () => Promise<NavGroup[]>
  reset: () => void
}

let inflight: { token: string; promise: Promise<NavGroup[]> } | null = null

export const useMenuStore = create<MenuState>()((set, get) => {
  const request = (accessToken: string): Promise<NavGroup[]> => {
    if (inflight?.token === accessToken) return inflight.promise

    const promise = (async () => {
      set({ status: 'loading', error: null, token: accessToken })
      try {
        const nodes = await fetchMenus(accessToken)
        const menus = convertBackendMenus(nodes)
        set({ menus, status: 'ready', error: null, loadedFor: accessToken })
        return menus
      } catch (error) {
        set({
          status: 'error',
          error: error instanceof Error ? error.message : 'Menu request failed',
          loadedFor: null,
        })
        throw error
      } finally {
        if (inflight?.token === accessToken) inflight = null
      }
    })()

    inflight = { token: accessToken, promise }
    return promise
  }

  return {
    menus: [],
    status: 'idle',
    error: null,
    loadedFor: null,
    token: null,
    load: (accessToken, options) => {
      if (!accessToken) return Promise.resolve([])
      const { status, loadedFor } = get()
      if (!options?.force && loadedFor === accessToken && status === 'ready') {
        return Promise.resolve(get().menus)
      }
      return request(accessToken)
    },
    retry: () => {
      const { token } = get()
      return token ? request(token) : Promise.resolve([])
    },
    reset: () => {
      inflight = null
      set({
        menus: [],
        status: 'idle',
        error: null,
        loadedFor: null,
        token: null,
      })
    },
  }
})

useAuthStore.subscribe((state, previous) => {
  if (previous.auth.accessToken && !state.auth.accessToken) {
    useMenuStore.getState().reset()
  }
})
