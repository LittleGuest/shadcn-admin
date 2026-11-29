import { useEffect, useRef, useState } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { useTransitionStore } from '@/stores/transition-store'
import { cn } from '@/lib/utils'

/** Faster navigations finish before the spinner appears, avoiding a flash. */
const SHOW_DELAY = 200
/** Once shown, keep the spinner visible for at least this long. */
const MIN_SHOW_TIME = 500

/**
 * Content loading overlay shown while the router is navigating.
 * Mirrors vben's `VbenSpinner` usage in the basic layout content.
 */
export function ContentSpinner() {
  const enabled = useTransitionStore((state) => state.loading)
  const status = useRouterState({ select: (state) => state.status })

  const [spinning, setSpinning] = useState(false)
  const [rendered, setRendered] = useState(false)
  const spinningRef = useRef(false)
  const showTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const startTime = useRef(0)

  const clearShowTimer = () => {
    if (showTimer.current) {
      clearTimeout(showTimer.current)
      showTimer.current = null
    }
  }

  const clearHideTimer = () => {
    if (hideTimer.current) {
      clearTimeout(hideTimer.current)
      hideTimer.current = null
    }
  }

  useEffect(() => {
    if (!enabled) {
      // Reset outside the effect body so it only schedules external work.
      clearShowTimer()
      clearHideTimer()
      hideTimer.current = setTimeout(() => {
        hideTimer.current = null
        spinningRef.current = false
        setSpinning(false)
      }, 0)
      return
    }

    if (status === 'pending') {
      clearHideTimer()
      clearShowTimer()
      showTimer.current = setTimeout(() => {
        showTimer.current = null
        startTime.current = performance.now()
        spinningRef.current = true
        setRendered(true)
        setSpinning(true)
      }, SHOW_DELAY)
      return
    }

    // Navigation finished: never show a spinner for fast navigations and keep
    // an already visible spinner on screen until the minimum duration passes.
    clearShowTimer()
    if (!spinningRef.current) return

    const elapsed = performance.now() - startTime.current
    hideTimer.current = setTimeout(
      () => {
        hideTimer.current = null
        spinningRef.current = false
        setSpinning(false)
      },
      Math.max(0, MIN_SHOW_TIME - elapsed)
    )
  }, [status, enabled])

  useEffect(
    () => () => {
      clearShowTimer()
      clearHideTimer()
    },
    []
  )

  return (
    <div
      data-slot='content-spinner'
      aria-hidden={!spinning}
      className={cn(
        'absolute inset-0 z-100 flex items-center justify-center bg-background/50 backdrop-blur-xs transition-all duration-500',
        spinning ? 'opacity-100' : 'pointer-events-none invisible opacity-0'
      )}
    >
      {rendered && (
        <div className={cn('content-spinner-loader', !spinning && 'paused')} />
      )}
    </div>
  )
}
