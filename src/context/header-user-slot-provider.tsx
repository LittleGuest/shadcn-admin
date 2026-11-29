import { createContext, useContext } from 'react'

/**
 * Lets a route subtree replace the header's user dropdown with its own control
 * (Clerk's `<UserButton />`).
 *
 * vben renders a single layout-level header, so a page can no longer pass a
 * user control to `<Header>` directly — the slot is provided above the layout
 * in the route tree instead.
 */
const HeaderUserSlotContext = createContext<React.ReactNode>(null)

type HeaderUserSlotProviderProps = {
  value: React.ReactNode
  children?: React.ReactNode
}

export function HeaderUserSlotProvider({
  value,
  children,
}: HeaderUserSlotProviderProps) {
  return (
    <HeaderUserSlotContext.Provider value={value}>
      {children}
    </HeaderUserSlotContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useHeaderUserSlot() {
  return useContext(HeaderUserSlotContext)
}
