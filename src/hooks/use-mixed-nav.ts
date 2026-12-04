import { useEffect } from 'react'
import { useLocation } from '@tanstack/react-router'
import { useMixedNavStore } from '@/stores/mixed-nav-store'
import { getGroupDefaultUrl, isGroupActive } from '@/lib/nav-active'
import { useNavGroups } from './use-nav-groups'

/**
 * Root menu selection for the `mixed-nav` layout: the header renders the
 * navigation groups and the sidebar renders the items of the selected group.
 */
export function useMixedNav() {
  const pathname = useLocation({ select: (location) => location.pathname })
  const groups = useNavGroups()
  const selectedGroupTitle = useMixedNavStore(
    (state) => state.selectedGroupTitle
  )
  const selectedAtPath = useMixedNavStore((state) => state.selectedAtPath)
  const selectGroup = useMixedNavStore((state) => state.selectGroup)
  const lastVisitedByGroup = useMixedNavStore(
    (state) => state.lastVisitedByGroup
  )
  const rememberGroupPath = useMixedNavStore((state) => state.rememberGroupPath)

  const pathGroup = groups.find((group) => isGroupActive(pathname, group))

  // Remember the last route visited under each root group so that
  // `sidebar.autoActivateChild` can restore it, mirroring vben's `defaultSubMap`.
  const pathGroupTitle = pathGroup?.title
  useEffect(() => {
    if (pathGroupTitle) rememberGroupPath(pathGroupTitle, pathname)
  }, [pathGroupTitle, pathname, rememberGroupPath])

  // A header selection only applies while the route stays on the same path.
  const activeTitle =
    selectedGroupTitle && selectedAtPath === pathname
      ? selectedGroupTitle
      : pathGroup?.title

  const activeGroup =
    groups.find((group) => group.title === activeTitle) ??
    pathGroup ??
    groups[0]

  /**
   * Route to open when a root menu is selected with `autoActivateChild`:
   * the last visited route of that group, otherwise its first link.
   */
  const resolveGroupTarget = (groupTitle: string) => {
    const group = groups.find((item) => item.title === groupTitle)
    if (!group) return undefined
    return lastVisitedByGroup[groupTitle] ?? getGroupDefaultUrl(group)
  }

  return {
    groups,
    activeGroup,
    selectGroup: (groupTitle: string) => selectGroup(groupTitle, pathname),
    resolveGroupTarget,
  }
}
