import { useLocation } from '@tanstack/react-router'
import { getNavMeta } from '@/lib/nav-meta'
import { useNavGroups } from './use-nav-groups'

/**
 * 当前路由是否声明了 meta.hideSidebar（沿导航链继承，与 vben 的路由 meta 合并一致）。
 * 只影响侧边栏的显示，不会修改用户持久化的侧边栏偏好。
 */
export function useHideSidebar(): boolean {
  const pathname = useLocation({ select: (location) => location.pathname })
  const groups = useNavGroups()
  return getNavMeta(pathname, groups)?.hideSidebar ?? false
}