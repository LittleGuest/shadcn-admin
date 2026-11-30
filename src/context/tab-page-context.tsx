import { createContext, useContext, useMemo } from 'react'
import { useNavigate } from '@tanstack/react-router'
import type { NavigateFn } from '@/hooks/use-table-url-state'

/**
 * URL search snapshot for a tabbed page.
 *
 * With the tabbar keep-alive enabled, cached pages stay mounted while their
 * tab is hidden, so they cannot read the live router search (it belongs to the
 * active route). The keep-alive host freezes the last search of the page in
 * this context instead. When the page is active the snapshot is the live
 * parsed search, so URL updates keep flowing through as before.
 */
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

/**
 * Navigate bound to the current location, updating only the URL search.
 * Mirrors `route.useNavigate()` without requiring the route to be matched,
 * so cached keep-alive pages can keep writing filters to their tab URL.
 */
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
