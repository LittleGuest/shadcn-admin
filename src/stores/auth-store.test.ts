import { clearCookies } from '@/test-utils/cookies'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getCookie } from '@/lib/cookies'
import { decodeAuthUser } from './auth-store'

async function importAuthStore() {
  const { useAuthStore } = await import('./auth-store')
  return useAuthStore
}

const sampleUser = {
  accountNo: 'ACC-1',
  email: 'user@example.com',
  role: ['user'],
  exp: Date.now() + 60 * 60 * 1000,
}

describe('useAuthStore', () => {
  beforeEach(() => {
    clearCookies()
    vi.resetModules()
  })

  it('starts with an empty access token when nothing is persisted', async () => {
    const useAuthStore = await importAuthStore()

    expect(useAuthStore.getState().auth.accessToken).toBe('')
    expect(useAuthStore.getState().auth.user).toBeNull()
  })

  it('persists access token so a new store instance reads it back', async () => {
    const useAuthStore = await importAuthStore()
    useAuthStore.getState().auth.setAccessToken('session-token')

    vi.resetModules()
    const useAuthStoreAfterReload = await importAuthStore()

    expect(useAuthStoreAfterReload.getState().auth.accessToken).toBe(
      'session-token'
    )
  })

  it('clears persisted access token when resetAccessToken is used', async () => {
    const useAuthStore = await importAuthStore()
    useAuthStore.getState().auth.setAccessToken('to-clear')
    useAuthStore.getState().auth.resetAccessToken()

    vi.resetModules()
    const useAuthStoreAfterReload = await importAuthStore()

    expect(useAuthStoreAfterReload.getState().auth.accessToken).toBe('')
  })

  it('updates the signed-in user via setUser', async () => {
    const useAuthStore = await importAuthStore()

    useAuthStore.getState().auth.setUser({ ...sampleUser })

    expect(useAuthStore.getState().auth.user).toEqual(sampleUser)
  })

  it('persists the signed-in user (and its roles) across a reload', async () => {
    const useAuthStore = await importAuthStore()
    useAuthStore.getState().auth.setUser({ ...sampleUser })

    expect(decodeAuthUser(getCookie('auth_user'))).toEqual(sampleUser)
  })

  it('does not restore a user whose session already expired', async () => {
    const raw = encodeURIComponent(
      JSON.stringify({ ...sampleUser, exp: Date.now() - 1000 })
    )

    expect(decodeAuthUser(raw)).toBeNull()
  })

  it('ignores a malformed user cookie', () => {
    expect(decodeAuthUser('not-json')).toBeNull()
  })

  it('tracks the session-expired flag', async () => {
    const useAuthStore = await importAuthStore()

    useAuthStore.getState().auth.markSessionExpired()
    expect(useAuthStore.getState().auth.sessionExpired).toBe(true)

    useAuthStore.getState().auth.resolveSessionExpired()
    expect(useAuthStore.getState().auth.sessionExpired).toBe(false)
  })

  it('renews an expired session through the refresh endpoint', async () => {
    const useAuthStore = await importAuthStore()
    useAuthStore.getState().auth.setUser({
      ...sampleUser,
      exp: Date.now() - 1000,
    })
    expect(getCookie('auth_user')).toBeDefined()

    const before = Date.now()
    const refreshedUser = {
      ...sampleUser,
      id: 'u-test',
      username: 'user',
      realName: 'Test User',
      firstName: 'Test',
      lastName: 'User',
      phoneNumber: '',
      status: 'active',
      exp: before + 60 * 60 * 1000,
    }
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            code: 0,
            data: { token: 'refreshed-token', user: refreshedUser },
            message: 'ok',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
    )

    await expect(useAuthStore.getState().auth.refreshSession()).resolves.toBe(
      true
    )

    const refreshed = useAuthStore.getState().auth.user
    expect(refreshed?.exp).toBeGreaterThan(before)
    expect(refreshed?.email).toBe(sampleUser.email)
    expect(useAuthStore.getState().auth.accessToken).toBe('refreshed-token')
    expect(useAuthStore.getState().auth.sessionExpired).toBe(false)
    expect(decodeAuthUser(getCookie('auth_user'))).not.toBeNull()
  })

  it('reports a failed refresh when the endpoint rejects the session', async () => {
    const useAuthStore = await importAuthStore()
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ code: 40100, data: null, message: 'no' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        })
      )
    )

    await expect(useAuthStore.getState().auth.refreshSession()).resolves.toBe(
      false
    )
  })

  it('reset clears user and access token and drops persistence', async () => {
    const useAuthStore = await importAuthStore()
    useAuthStore.getState().auth.setAccessToken('will-be-cleared')
    useAuthStore.getState().auth.setUser({ ...sampleUser })

    useAuthStore.getState().auth.reset()

    expect(useAuthStore.getState().auth.user).toBeNull()
    expect(useAuthStore.getState().auth.accessToken).toBe('')

    vi.resetModules()
    const useAuthStoreAfterReload = await importAuthStore()

    expect(useAuthStoreAfterReload.getState().auth.user).toBeNull()
    expect(useAuthStoreAfterReload.getState().auth.accessToken).toBe('')
  })
})
