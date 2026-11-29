import { createContext, useContext } from 'react'

/**
 * Current pathname used to restart the page transition animation.
 * `null` outside the authenticated layout, so isolated `Main` renders
 * (for example in tests) skip the animation.
 */
const PageTransitionContext = createContext<string | null>(null)

type PageTransitionProviderProps = {
  pathname: string
  children: React.ReactNode
}

export function PageTransitionProvider({
  pathname,
  children,
}: PageTransitionProviderProps) {
  return (
    <PageTransitionContext value={pathname}>{children}</PageTransitionContext>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePageTransitionKey() {
  return useContext(PageTransitionContext)
}
