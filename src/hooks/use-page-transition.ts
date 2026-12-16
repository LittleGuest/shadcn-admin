import { usePageTransitionKey } from '@/context/page-transition-provider'
import { useTransitionStore } from '@/stores/transition-store'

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
