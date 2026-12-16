import { useEffect } from 'react'
import { useLocation } from '@tanstack/react-router'
import { useMixedNavStore } from '@/stores/mixed-nav-store'
import { getGroupDefaultUrl, isGroupActive } from '@/lib/nav-active'
import { useNavGroups } from './use-nav-groups'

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

  const pathGroupTitle = pathGroup?.title
  useEffect(() => {
    if (pathGroupTitle) rememberGroupPath(pathGroupTitle, pathname)
  }, [pathGroupTitle, pathname, rememberGroupPath])

  const activeTitle =
    selectedGroupTitle && selectedAtPath === pathname
      ? selectedGroupTitle
      : pathGroup?.title

  const activeGroup =
    groups.find((group) => group.title === activeTitle) ??
    pathGroup ??
    groups[0]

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
