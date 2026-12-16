import { create } from 'zustand'
import { authApi } from '@/lib/api/auth'
import { getCookie, setCookie, removeCookie } from '@/lib/cookies'

const ACCESS_TOKEN = 'thisisjustarandomstring'
const AUTH_USER = 'auth_user'


export interface AuthUser {
  id?: string
  accountNo: string
  username?: string
  email: string
  role: string[]
  exp: number
  realName?: string
  firstName?: string
  lastName?: string
  avatar?: string | null
  phoneNumber?: string
  status?: string
  introduction?: string | null
}

interface AuthState {
  auth: {
    user: AuthUser | null
    setUser: (user: AuthUser | null) => void
    accessToken: string
    setAccessToken: (accessToken: string) => void
    resetAccessToken: () => void
    sessionExpired: boolean
    markSessionExpired: () => void
    resolveSessionExpired: () => void
    refreshSession: () => Promise<boolean>
    reset: () => void
  }
}

function readUserCookie(): AuthUser | null {
  const raw = getCookie(AUTH_USER)
  const user = decodeAuthUser(raw)
  if (!user) removeCookie(AUTH_USER)
  return user
}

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
      refreshSession: async () => {
        try {
          const session = await authApi.refresh()
          writeUserCookie(session.user)
          setCookie(ACCESS_TOKEN, JSON.stringify(session.token))
          set((state) => ({
            ...state,
            auth: {
              ...state.auth,
              user: session.user,
              accessToken: session.token,
              sessionExpired: false,
            },
          }))
          return true
        } catch {
          return false
        }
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
