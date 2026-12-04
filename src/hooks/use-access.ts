import { useCallback, useMemo } from 'react'
import { useAppPreferenceStore } from '@/stores/app-preference-store'
import { useAuthStore } from '@/stores/auth-store'
import { type AccessMode, codesForRoles } from '@/lib/access'

const NO_ROLES: string[] = []

/** Cycle used by the access demo, in the order vben's own demo walks it. */
const ACCESS_MODE_ORDER: AccessMode[] = ['frontend', 'backend', 'mixed']

export function nextAccessMode(mode: AccessMode): AccessMode {
  const index = ACCESS_MODE_ORDER.indexOf(mode)
  return ACCESS_MODE_ORDER[(index + 1) % ACCESS_MODE_ORDER.length]
}

/**
 * vben's `useAccess`: role and permission-code checks for the signed-in user,
 * plus the `app.accessMode` switch used by the access demo page.
 */
export function useAccess() {
  const accessMode = useAppPreferenceStore((state) => state.accessMode)
  const setAccessMode = useAppPreferenceStore((state) => state.setAccessMode)
  const userRoles = useAuthStore((state) => state.auth.user?.role)
  const roles = userRoles ?? NO_ROLES
  const codes = useMemo(() => codesForRoles(roles), [roles])

  const hasAccessByRoles = useCallback(
    (required: readonly string[]) =>
      required.some((role) => roles.includes(role)),
    [roles]
  )

  const hasAccessByCodes = useCallback(
    (required: readonly string[]) =>
      required.some((code) => codes.includes(code)),
    [codes]
  )

  const toggleAccessMode = useCallback(
    () => setAccessMode(nextAccessMode(accessMode)),
    [accessMode, setAccessMode]
  )

  return {
    accessMode,
    roles,
    codes,
    hasAccessByRoles,
    hasAccessByCodes,
    setAccessMode,
    toggleAccessMode,
  }
}
