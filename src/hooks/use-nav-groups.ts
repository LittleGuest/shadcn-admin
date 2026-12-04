import { useEffect, useMemo } from 'react'
import { useAppPreferenceStore } from '@/stores/app-preference-store'
import { useAuthStore } from '@/stores/auth-store'
import { useMenuStore } from '@/stores/menu-store'
import { codesForRoles, filterNavGroups } from '@/lib/access'
import { sidebarData } from '@/components/layout/data/sidebar-data'
import type { NavGroup } from '@/components/layout/types'

/**
 * Navigation tree visible to the signed-in account.
 *
 * - `frontend` / `mixed`: vben's `accessMenus`, filtered from the local route
 *   table by the signed-in roles (and codes).
 * - `backend`: the tree `/menu/all` returned for this session; no local
 *   filtering, because the server already decided what exists.
 *
 * Without a signed-in user (component tests, or the moment before login) the
 * full local tree is returned so nothing flickers away.
 */
export function useNavGroups(): NavGroup[] {
  const roles = useAuthStore((state) => state.auth.user?.role)
  const accessToken = useAuthStore((state) => state.auth.accessToken)
  const accessMode = useAppPreferenceStore((state) => state.accessMode)
  const menus = useMenuStore((state) => state.menus)
  const load = useMenuStore((state) => state.load)
  const codes = useMemo(() => codesForRoles(roles ?? []), [roles])

  // Switching the mode in the preferences drawer has to pull the tree in
  // without waiting for the next navigation, like vben re-reading the menu when
  // `accessMode` changes.
  useEffect(() => {
    if (accessMode !== 'backend' || !accessToken) return
    // Failures are surfaced by the route guard, which owns the error state.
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
