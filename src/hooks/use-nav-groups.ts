import { useEffect, useMemo } from 'react'
import { useAppPreferenceStore } from '@/stores/app-preference-store'
import { useAuthStore } from '@/stores/auth-store'
import { useMenuStore } from '@/stores/menu-store'
import { codesForRoles, filterNavGroups } from '@/lib/access'
import { sidebarData } from '@/components/layout/data/sidebar-data'
import type { NavGroup } from '@/components/layout/types'

export function useNavGroups(): NavGroup[] {
  const roles = useAuthStore((state) => state.auth.user?.role)
  const accessToken = useAuthStore((state) => state.auth.accessToken)
  const accessMode = useAppPreferenceStore((state) => state.accessMode)
  const menus = useMenuStore((state) => state.menus)
  const load = useMenuStore((state) => state.load)
  const codes = useMemo(() => codesForRoles(roles ?? []), [roles])

  useEffect(() => {
    if (accessMode !== 'backend' || !accessToken) return
    void load(accessToken).catch(() => undefined)
  }, [accessMode, accessToken, load])

  return useMemo(() => {
    if (accessMode === 'backend') return menus
    return roles?.length
      ? filterNavGroups(sidebarData.navGroups, roles, {
          codes,
          mode: accessMode,
        })
      : sidebarData.navGroups
  }, [accessMode, menus, roles, codes])
}
