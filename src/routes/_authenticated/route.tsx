import { createFileRoute, redirect } from '@tanstack/react-router'
import { useAppPreferenceStore } from '@/stores/app-preference-store'
import { useAuthStore } from '@/stores/auth-store'
import { codesForRoles, resolveGuardRedirect } from '@/lib/access'
import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'
import { sidebarData } from '@/components/layout/data/sidebar-data'

export const Route = createFileRoute('/_authenticated')({
  /**
   * vben guards every protected route in `router.beforeEach`: without a session
   * the user is sent back to the sign-in page (remembering where they wanted to
   * go), and a signed-in account without the required authority lands on 403.
   */
  beforeLoad: ({ location }) => {
    const { accessToken, user } = useAuthStore.getState().auth
    const accessMode = useAppPreferenceStore.getState().accessMode
    const target = resolveGuardRedirect({
      accessToken,
      roles: user?.role,
      codes: codesForRoles(user?.role ?? []),
      accessMode,
      pathname: location.pathname,
      href: location.href,
      groups: sidebarData.navGroups,
    })

    if (!target) return

    if (target.to === '/sign-in') {
      throw redirect({ to: '/sign-in', search: target.search, replace: true })
    }
    throw redirect({ to: target.to, replace: true })
  },
  component: AuthenticatedLayout,
})
