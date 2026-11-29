import { usePageTransitionKey } from '@/context/page-transition-provider'
import { useTransitionStore } from '@/stores/transition-store'

/**
 * Resolved page transition preset, mirroring vben's `transition` preferences
 * applied to the routed component. `key` restarts the CSS animation on every
 * navigation; `className` is `undefined` when transitions are disabled (or when
 * rendered outside the authenticated layout, where no pathname is available).
 */
export function usePageTransition() {
  const transitionKey = usePageTransitionKey()
  const enabled = useTransitionStore((state) => state.enabled)
  const name = useTransitionStore((state) => state.name)
  const animated = enabled && transitionKey !== null

  return {
    key: animated ? transitionKey : 'static',
    className: animated ? `page-transition-${name}` : undefined,
  }
}
