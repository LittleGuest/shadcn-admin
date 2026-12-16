import { useAuthStore } from '@/stores/auth-store'
import { sidebarData } from '@/components/layout/data/sidebar-data'

export function useSessionUser() {
  const user = useAuthStore((state) => state.auth.user)
  return {
    name: user?.realName || user?.username || sidebarData.user.name,
    email: user?.email || sidebarData.user.email,
    avatar: user?.avatar || sidebarData.user.avatar,
    tagText: sidebarData.user.tagText,
  }
}
