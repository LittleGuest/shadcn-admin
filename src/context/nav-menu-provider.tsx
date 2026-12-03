import { createContext, useContext, useState } from 'react'
import { useSidebar } from '@/components/ui/sidebar'

/**
 * Open submenu keys of the sidebar navigation.
 *
 * vben renders the whole sidebar through a single `Menu` instance, so its
 * `navigation.accordion` preference collapses submenus across *all* groups
 * (`openedMenus` lives inside `@vben-core/menu-ui`'s `menu.vue`). Keeping the
 * keys above the individual `NavGroup`s reproduces that scope.
 */
type NavMenuContextType = {
  openKeys: string[]
  setOpenKeys: React.Dispatch<React.SetStateAction<string[]>>
}

const NavMenuContext = createContext<NavMenuContextType | null>(null)

export function NavMenuProvider({ children }: { children: React.ReactNode }) {
  const { state, isMobile } = useSidebar()
  const collapsed = state === 'collapsed' && !isMobile
  const [openKeys, setOpenKeys] = useState<string[]>([])
  const [wasCollapsed, setWasCollapsed] = useState(collapsed)

  // vben drops `openedMenus` when the menu collapses
  // (`watch(() => props.collapse, (value) => value && (openedMenus.value = []))`),
  // so re-expanding the sidebar starts with every submenu closed.
  if (wasCollapsed !== collapsed) {
    setWasCollapsed(collapsed)
    if (collapsed) setOpenKeys([])
  }

  return (
    <NavMenuContext value={{ openKeys, setOpenKeys }}>
      {children}
    </NavMenuContext>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useNavMenu() {
  return useContext(NavMenuContext)
}
