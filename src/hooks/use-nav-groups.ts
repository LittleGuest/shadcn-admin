import { useMemo } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { filterNavGroups } from '@/lib/access'
import { sidebarData } from '@/components/layout/data/sidebar-data'

/**
 * Navigation tree visible to the signed-in roles, mirroring vben's
 * `accessStore.accessMenus`. Without a signed-in user (component tests, or the
 * moment before login) the full tree is returned so nothing flickers away.
 */
export function useNavGroups() {
  const roles = useAuthStore((state) => state.auth.user?.role)

  return useMemo(
    () =>
      roles?.length
        ? filterNavGroups(sidebarData.navGroups, roles)
        : sidebarData.navGroups,
    [roles]
  )
}
