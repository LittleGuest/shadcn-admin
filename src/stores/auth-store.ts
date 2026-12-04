import { create } from 'zustand'
import { getCookie, setCookie, removeCookie } from '@/lib/cookies'

const ACCESS_TOKEN = 'thisisjustarandomstring'
const AUTH_USER = 'auth_user'

/** Session length handed out by the mock sign-in, reused when refreshing. */
const SESSION_DURATION = 24 * 60 * 60 * 1000

export interface AuthUser {
  accountNo: string
  email: string
  role: string[]
  exp: number
}

interface AuthState {
  auth: {
    user: AuthUser | null
    setUser: (user: AuthUser | null) => void
    accessToken: string
    setAccessToken: (accessToken: string) => void
    resetAccessToken: () => void
    /**
     * Set when the session ran out while the app was open. vben keeps the same
     * idea in `accessStore`, which shows either the expired page or the modal
     * depending on `app.loginExpiredMode`.
     */
    sessionExpired: boolean
    markSessionExpired: () => void
    resolveSessionExpired: () => void
    /**
     * Extend the current session without asking for the password again,
     * mirroring the request client's refresh-token flow
     * (`app.enableRefreshToken`). The demo has no backend, so the remembered
     * account stands in for the refresh token.
     */
    refreshSession: () => boolean
    reset: () => void
  }
}

function readUserCookie(): AuthUser | null {
  const raw = getCookie(AUTH_USER)
  const user = decodeAuthUser(raw)
  // A stale cookie must not resurrect an expired session.
  if (!user) removeCookie(AUTH_USER)
  return user
}

/** Decode the persisted user and reject a session that already expired. */
export function decodeAuthUser(
  raw: string | undefined,
  now = Date.now()
): AuthUser | null {
  if (!raw) return null

  try {
    const user = JSON.parse(decodeURIComponent(raw)) as AuthUser
    if (!user?.exp || user.exp <= now) return null
    return user
  } catch {
    return null
  }
}

function writeUserCookie(user: AuthUser | null) {
  if (!user) {
    removeCookie(AUTH_USER)
    return
  }
  const maxAge = Math.max(1, Math.floor((user.exp - Date.now()) / 1000))
  setCookie(AUTH_USER, encodeURIComponent(JSON.stringify(user)), maxAge)
}

export const useAuthStore = create<AuthState>()((set) => {
  const cookieState = getCookie(ACCESS_TOKEN)
  const initToken = cookieState ? JSON.parse(cookieState) : ''
  return {
    auth: {
      user: readUserCookie(),
      setUser: (user) =>
        set((state) => {
          writeUserCookie(user)
          return { ...state, auth: { ...state.auth, user } }
        }),
      accessToken: initToken,
      setAccessToken: (accessToken) =>
        set((state) => {
          setCookie(ACCESS_TOKEN, JSON.stringify(accessToken))
          return {
            ...state,
            auth: { ...state.auth, accessToken, sessionExpired: false },
          }
        }),
      resetAccessToken: () =>
        set((state) => {
          removeCookie(ACCESS_TOKEN)
          return { ...state, auth: { ...state.auth, accessToken: '' } }
        }),
      sessionExpired: false,
      markSessionExpired: () =>
        set((state) => ({
          ...state,
          auth: { ...state.auth, sessionExpired: true },
        })),
      resolveSessionExpired: () =>
        set((state) => ({
          ...state,
          auth: { ...state.auth, sessionExpired: false },
        })),
      refreshSession: () => {
        const raw = getCookie(AUTH_USER)
        if (!raw) return false

        let previous: AuthUser | null = null
        try {
          previous = JSON.parse(decodeURIComponent(raw)) as AuthUser
        } catch {
          return false
        }
        if (!previous?.email) return false

        const user: AuthUser = {
          ...previous,
          exp: Date.now() + SESSION_DURATION,
        }
        writeUserCookie(user)
        set((state) => ({
          ...state,
          auth: { ...state.auth, user, sessionExpired: false },
        }))
        return true
      },
      reset: () =>
        set((state) => {
          removeCookie(ACCESS_TOKEN)
          removeCookie(AUTH_USER)
          return {
            ...state,
            auth: {
              ...state.auth,
              user: null,
              accessToken: '',
              sessionExpired: false,
            },
          }
        }),
    },
  }
})
