import { createContext, useContext, useState } from 'react'
import { useSidebar } from '@/components/ui/sidebar'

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
