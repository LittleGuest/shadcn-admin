import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import { useAppPreferenceStore } from '@/stores/app-preference-store'
import { useAuthStore } from '@/stores/auth-store'
import { useMenuStore } from '@/stores/menu-store'
import { codesForRoles, resolveGuardRedirect } from '@/lib/access'
import { MenuRequestError } from '@/lib/menu-api'
import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'
import { sidebarData } from '@/components/layout/data/sidebar-data'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: async ({ location }) => {
    const { accessToken, user } = useAuthStore.getState().auth
    const accessMode = useAppPreferenceStore.getState().accessMode

    if (!accessToken || !user?.role?.length) {
      throw redirect({
        to: '/sign-in',
        search: { redirect: location.href },
        replace: true,
      })
    }

    if (accessMode === 'backend') {
      try {
        await useMenuStore.getState().load(accessToken)
      } catch (error) {
        if (error instanceof MenuRequestError && error.status === 401) {
          useAuthStore.getState().auth.reset()
          throw redirect({
            to: '/sign-in',
            search: { redirect: location.href },
            replace: true,
          })
        }
        throw error
      }
    }

    const target = resolveGuardRedirect({
      accessToken,
      roles: user.role,
      codes: codesForRoles(user.role),
      accessMode,
      pathname: location.pathname,
      href: location.href,
      groups:
        accessMode === 'backend'
          ? useMenuStore.getState().menus
          : sidebarData.navGroups,
    })

    if (!target) return

    if (target.to === 'not-found') throw notFound()
    if (target.to === '/sign-in') {
      throw redirect({ to: '/sign-in', search: target.search, replace: true })
    }
    throw redirect({ to: target.to, replace: true })
  },
  component: AuthenticatedLayout,
})
