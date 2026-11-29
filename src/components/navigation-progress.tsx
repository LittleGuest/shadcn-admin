import { useEffect, useRef } from 'react'
import { useRouterState } from '@tanstack/react-router'
import LoadingBar, { type LoadingBarRef } from 'react-top-loading-bar'
import { useTabbarStore } from '@/stores/tabbar-store'
import { useTransitionStore } from '@/stores/transition-store'

/** Mirrors vben's progress flash around the re-created router view. */
const REFRESH_PROGRESS_DURATION = 250

export function NavigationProgress() {
  const ref = useRef<LoadingBarRef>(null)
  const state = useRouterState()
  const enabled = useTransitionStore((state) => state.progress)
  const refreshToken = useTabbarStore((state) => state.refreshToken)
  const lastRefreshToken = useRef(refreshToken)

  useEffect(() => {
    if (!enabled) {
      ref.current?.complete()
      return
    }
    if (state.status === 'pending') {
      ref.current?.continuousStart()
    } else {
      ref.current?.complete()
    }
  }, [state.status, enabled])

  // vben's `refreshTab` re-creates the router view between `startProgress` and
  // `stopProgress`, so the tabbar reload flashes the progress bar as well.
  useEffect(() => {
    if (refreshToken === lastRefreshToken.current) return
    lastRefreshToken.current = refreshToken
    if (!enabled) return

    ref.current?.continuousStart()
    const timer = setTimeout(
      () => ref.current?.complete(),
      REFRESH_PROGRESS_DURATION
    )
    return () => clearTimeout(timer)
  }, [refreshToken, enabled])

  if (!enabled) return null

  return (
    <LoadingBar
      color='var(--muted-foreground)'
      ref={ref}
      shadow={true}
      height={2}
    />
  )
}
