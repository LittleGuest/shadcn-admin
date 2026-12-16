import { createContext, useContext, useMemo } from 'react'
import { useNavigate } from '@tanstack/react-router'
import type { NavigateFn } from '@/hooks/use-table-url-state'

const TabPageSearchContext = createContext<
  Record<string, unknown> | undefined
>(undefined)

type TabPageSearchProviderProps = {
  value?: Record<string, unknown>
  children: React.ReactNode
}

export function TabPageSearchProvider({
  value,
  children,
}: TabPageSearchProviderProps) {
  return (
    <TabPageSearchContext value={value}>{children}</TabPageSearchContext>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTabPageSearch<
  T = Record<string, unknown>,
>(): T {
  const value = useContext(TabPageSearchContext)
  return (value ?? {}) as T
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTabPageNavigate(): NavigateFn {
  const navigate = useNavigate()
  return useMemo(() => {
    const fn: NavigateFn = (opts) => {
      void navigate({
        search: opts.search as never,
        replace: opts.replace,
      })
    }
    return fn
  }, [navigate])
}
