import { useEffect } from 'react'
import { useLocation, useRouter } from '@tanstack/react-router'
import { useMixedNavStore } from '@/stores/mixed-nav-store'
import { getFirstNavUrl, isItemActive } from '@/lib/nav-active'
import { useLayout } from '@/context/layout-provider'
import type { NavItem } from '@/components/layout/types'
import { useMixedNav } from './use-mixed-nav'

/**
 * State for vben's `header-mixed-nav` preset: the header renders the root
 * menus, the sidebar rail renders the selected root's menus and the submenu
 * column renders the selected menu's children.
 */
export function useHeaderMixedNav() {
  const pathname = useLocation({ select: (location) => location.pathname })
  const { history } = useRouter()
  const { autoActivateChild } = useLayout()
  const { activeGroup } = useMixedNav()
  const selectedItemTitle = useMixedNavStore((state) => state.selectedItemTitle)
  const selectedAtPath = useMixedNavStore((state) => state.selectedAtPath)
  const selectItem = useMixedNavStore((state) => state.selectItem)
  const lastVisitedByMenu = useMixedNavStore((state) => state.lastVisitedByMenu)
  const rememberMenuPath = useMixedNavStore((state) => state.rememberMenuPath)

  const pathItem = activeGroup?.items.find((item) =>
    isItemActive(pathname, item)
  )
  // A rail selection only applies while the route stays on the same path.
  const storedItem =
    selectedItemTitle && selectedAtPath === pathname
      ? activeGroup?.items.find((item) => item.title === selectedItemTitle)
      : undefined
  // Fall back to the menu that owns the route, then to the first menu with a
  // submenu so the two-column sidebar has something to show.
  const activeItem =
    storedItem ??
    pathItem ??
    activeGroup?.items.find((item) => !!item.items) ??
    activeGroup?.items[0]

  const panelItems: NavItem[] = activeItem?.items ?? []
  const panelVisible = panelItems.length > 0

  // Remember the last route visited under each menu so that
  // `sidebar.autoActivateChild` can restore it.
  const pathItemTitle = pathItem?.title
  useEffect(() => {
    if (pathItemTitle) rememberMenuPath(pathItemTitle, pathname)
  }, [pathItemTitle, pathname, rememberMenuPath])

  const handleSelectItem = (itemTitle: string) => {
    const item = activeGroup?.items.find((entry) => entry.title === itemTitle)
    if (!item) return

    if (item.items?.length) {
      selectItem(itemTitle, pathname)
      if (!autoActivateChild) return

      const target = lastVisitedByMenu[itemTitle] ?? getFirstNavUrl(item)
      if (target && target !== pathname) history.push(target)
      return
    }

    if (item.url && item.url !== pathname) history.push(item.url)
  }

  return {
    activeGroup,
    railItems: activeGroup?.items ?? [],
    activeItem,
    panelItems,
    panelVisible,
    handleSelectItem,
  }
}
