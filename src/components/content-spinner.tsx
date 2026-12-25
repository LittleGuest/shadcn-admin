import { useEffect, useRef, useState } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { useHeaderPreferenceStore } from '@/stores/header-preference-store'
import { useTabbarPreferenceStore } from '@/stores/tabbar-preference-store'
import { useTabbarStore } from '@/stores/tabbar-store'
import { useTransitionStore } from '@/stores/transition-store'
import {
  LAYOUT_FOOTER_HEIGHT,
  LAYOUT_HEADER_HEIGHT,
  LAYOUT_TABBAR_HEIGHT,
} from '@/lib/layout-metrics'
import { cn } from '@/lib/utils'
import { useEffectiveLayoutType, useLayout } from '@/context/layout-provider'

const SHOW_DELAY = 200
const MIN_SHOW_TIME = 500

type OverlayInsetsInput = {
  layoutType: string
  headerEnabled: boolean
  headerMode: string
  headerHidden: boolean
  tabbarEnabled: boolean
  contentMaximized: boolean
  footerEnabled: boolean
  footerFixed: boolean
}

/**
 * 内容遮罩只覆盖当前可见的内容视口：
 * - 顶部避开仍可见的 header 与 tabbar（滚动隐藏或内容最大化时不计入）
 * - 底部避开固定定位的 footer
 */
// eslint-disable-next-line react-refresh/only-export-components
export function getContentOverlayInsets({
  layoutType,
  headerEnabled,
  headerMode,
  headerHidden,
  tabbarEnabled,
  contentMaximized,
  footerEnabled,
  footerFixed,
}: OverlayInsetsInput) {
  const isFullContent = layoutType === 'full-content'
  if (isFullContent) {
    return { top: 0, bottom: 0 }
  }

  const scrollHidden =
    headerEnabled &&
    headerHidden &&
    !contentMaximized &&
    (headerMode === 'auto' || headerMode === 'auto-scroll')

  const headerHeight =
    headerEnabled && !contentMaximized && !scrollHidden
      ? LAYOUT_HEADER_HEIGHT
      : 0
  const tabbarHeight = tabbarEnabled && !scrollHidden ? LAYOUT_TABBAR_HEIGHT : 0
  const bottom =
    footerEnabled && footerFixed ? LAYOUT_FOOTER_HEIGHT : 0

  return { top: headerHeight + tabbarHeight, bottom }
}

export function ContentSpinner() {
  const enabled = useTransitionStore((state) => state.loading)
  const status = useRouterState({ select: (state) => state.status })
  const layoutType = useEffectiveLayoutType()
  const headerEnabled = useHeaderPreferenceStore((state) => state.enabled)
  const headerMode = useHeaderPreferenceStore((state) => state.mode)
  const headerHidden = useHeaderPreferenceStore((state) => state.hidden)
  const tabbarEnabled = useTabbarPreferenceStore((state) => state.enabled)
  const contentMaximized = useTabbarStore((state) => state.contentMaximized)
  const { footerEnabled, footerFixed } = useLayout()

  const headerSticky = headerMode !== 'static' || layoutType === 'mixed-nav'
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    if (headerSticky || layoutType === 'full-content') return

    const onScroll = () => {
      setScrollY(document.documentElement.scrollTop || document.body.scrollTop)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [headerSticky, layoutType])

  const insets = getContentOverlayInsets({
    layoutType,
    headerEnabled,
    headerMode,
    headerHidden,
    tabbarEnabled,
    contentMaximized,
    footerEnabled,
    footerFixed,
  })
  const top = headerSticky ? insets.top : Math.max(0, insets.top - scrollY)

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
      style={{ top, bottom: insets.bottom }}
      className={cn(
        'fixed inset-x-0 z-100 flex items-center justify-center bg-background/50 backdrop-blur-xs transition-all duration-500',
        spinning ? 'opacity-100' : 'pointer-events-none invisible opacity-0'
      )}
    >
      {rendered && (
        <div className={cn('content-spinner-loader', !spinning && 'paused')} />
      )}
    </div>
  )
}