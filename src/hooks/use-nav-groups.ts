import { useMemo } from 'react'
import { useAppPreferenceStore } from '@/stores/app-preference-store'
import { useAuthStore } from '@/stores/auth-store'
import { codesForRoles, filterNavGroups } from '@/lib/access'
import { sidebarData } from '@/components/layout/data/sidebar-data'

/**
 * Navigation tree visible to the signed-in roles, mirroring vben's
 * `accessStore.accessMenus`. Without a signed-in user (component tests, or the
 * moment before login) the full tree is returned so nothing flickers away.
 */
export function useNavGroups() {
  const roles = useAuthStore((state) => state.auth.user?.role)
  const accessMode = useAppPreferenceStore((state) => state.accessMode)
  const codes = useMemo(() => codesForRoles(roles ?? []), [roles])

  return useMemo(
    () =>
      roles?.length
        ? filterNavGroups(sidebarData.navGroups, roles, {
            codes,
            mode: accessMode,
          })
        : sidebarData.navGroups,
    [roles, codes, accessMode]
  )
}
