import { createContext, useContext } from 'react'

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
