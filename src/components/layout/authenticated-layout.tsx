import { useCallback, useEffect, useRef, useState, Fragment } from 'react'
import { Outlet, useLocation, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useAppPreferenceStore } from '@/stores/app-preference-store'
import { useAuthStore } from '@/stores/auth-store'
import { useHeaderPreferenceStore } from '@/stores/header-preference-store'
import { useTabbarStore } from '@/stores/tabbar-store'
import {
  resolveWidgetPosition,
  useWidgetPreferenceStore,
} from '@/stores/widget-preference-store'
import { LAYOUT_HEADER_HEIGHT } from '@/lib/layout-metrics'
import { resolveLayoutLayers } from '@/lib/layout-z-index'
import { TAB_KEEP_ALIVE_ENABLED } from '@/lib/tab-pages'
import { cn } from '@/lib/utils'
import {
  LayoutProvider,
  MIXED_NAV_WIDTH,
  useEffectiveLayoutType,
  useLayout,
} from '@/context/layout-provider'
import { PageTransitionProvider } from '@/context/page-transition-provider'
import { SearchProvider } from '@/context/search-provider'
import { TabPageSearchProvider } from '@/context/tab-page-context'
import { useHeaderMixedNav } from '@/hooks/use-header-mixed-nav'
import { useHideSidebar } from '@/hooks/use-hide-sidebar'
import { useIsMobile } from '@/hooks/use-mobile'
import { useWidgetPositionContext } from '@/hooks/use-widget-position'
import {
  SidebarInset,
  SidebarProvider,
  useSidebar,
} from '@/components/ui/sidebar'
import { BackTop } from '@/components/back-top'
import { Breadcrumb } from '@/components/breadcrumb'
import { CheckUpdates } from '@/components/check-updates'
import { ConfigDrawer } from '@/components/config-drawer'
import { ContentSpinner } from '@/components/content-spinner'
import { GlobalShortcuts } from '@/components/global-shortcuts'
import { AppSidebar } from '@/components/layout/app-sidebar'
import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'
import { HeaderWidgets } from '@/components/layout/header-widgets'
import { TabKeepAliveView } from '@/components/layout/tab-keep-alive'
import { Tabbar } from '@/components/layout/tabbar'
import { LockScreen } from '@/components/lock-screen'
import { LoginExpiredModal } from '@/components/login-expired-modal'
import { SkipToMain } from '@/components/skip-to-main'
import { Watermark } from '@/components/watermark'
import { IframeRouterView } from '@/features/iframe'

type AuthenticatedLayoutProps = {
  children?: React.ReactNode
}

export function AuthenticatedLayout({ children }: AuthenticatedLayoutProps) {
  return (
    <SearchProvider>
      <LayoutProvider>
        <AuthenticatedLayoutContent>{children}</AuthenticatedLayoutContent>
      </LayoutProvider>
    </SearchProvider>
  )
}

/**
 * 路由声明 meta.hideSidebar 时关闭移动端侧边栏抽屉，
 * 避免侧边栏重新出现时仍停留在展开状态。
 */
function SidebarVisibilitySync({ hidden }: { hidden: boolean }) {
  const { isMobile, setOpenMobile } = useSidebar()

  useEffect(() => {
    if (hidden && isMobile) setOpenMobile(false)
  }, [hidden, isMobile, setOpenMobile])

  return null
}

function AuthenticatedLayoutContent({ children }: AuthenticatedLayoutProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const isMobile = useIsMobile()
  const refreshToken = useTabbarStore((state) => state.refreshToken)
  const contentMaximized = useTabbarStore((state) => state.contentMaximized)
  const enableCheckUpdates = useAppPreferenceStore(
    (state) => state.enableCheckUpdates
  )
  const loginExpiredMode = useAppPreferenceStore(
    (state) => state.loginExpiredMode
  )
  const enableRefreshToken = useAppPreferenceStore(
    (state) => state.enableRefreshToken
  )
  const enablePreferences = useAppPreferenceStore(
    (state) => state.enablePreferences
  )
  const appZIndex = useAppPreferenceStore((state) => state.zIndex)
  const sessionUserExp = useAuthStore((state) => state.auth.user?.exp)
  const sessionExpired = useAuthStore((state) => state.auth.sessionExpired)
  const markSessionExpired = useAuthStore(
    (state) => state.auth.markSessionExpired
  )
  const refreshSession = useAuthStore((state) => state.auth.refreshSession)
  const resetAuth = useAuthStore((state) => state.auth.reset)
  const { t } = useTranslation()
  const headerEnabled = useHeaderPreferenceStore((state) => state.enabled)
  const headerHidden = useHeaderPreferenceStore((state) => state.hidden)
  const preferencesPosition = useWidgetPreferenceStore(
    (state) => state.position.preferences
  )
  const widgetPositionContext = useWidgetPositionContext()
  const floatingPreferences =
    resolveWidgetPosition(
      'preferences',
      preferencesPosition,
      widgetPositionContext
    ) === 'fixed'
  const {
    sidebarEnabled,
    sidebarWidth,
    collapsible,
    sidebarCollapsed,
    setSidebarCollapsed,
    sidebarExpandOnHover,
    sidebarCollapsedShowTitle,
  } = useLayout()
  const effectiveLayout = useEffectiveLayoutType()
  const hideSidebar = useHideSidebar()

  const isHeaderNav = effectiveLayout === 'header-nav'
  const isFullContent = effectiveLayout === 'full-content'
  const isSidebarMixed = effectiveLayout === 'sidebar-mixed-nav'
  const isHeaderMixed = effectiveLayout === 'header-mixed-nav'
  const headerMixedNav = useHeaderMixedNav()
  const isHeaderSidebarNav = effectiveLayout === 'header-sidebar-nav'
  const isMixedNav = effectiveLayout === 'mixed-nav'
  const isSideMode = !isHeaderNav && !isFullContent
  const headerOffset =
    (isHeaderSidebarNav || isMixedNav) &&
    headerEnabled &&
    !headerHidden &&
    !contentMaximized
      ? LAYOUT_HEADER_HEIGHT
      : 0

  const isTwoColumn = isSidebarMixed || isHeaderMixed
  const canExpandOnHover =
    sidebarEnabled &&
    !contentMaximized &&
    !isMobile &&
    sidebarCollapsed &&
    sidebarExpandOnHover &&
    (isTwoColumn ? collapsible !== 'none' : collapsible === 'icon')

  const [hoverExpanded, setHoverExpanded] = useState(false)
  const hoverTimer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(hoverTimer.current), [])

  const lastRefreshToken = useRef(refreshToken)
  useEffect(() => {
    if (refreshToken === lastRefreshToken.current) return
    lastRefreshToken.current = refreshToken
    window.scrollTo({ top: 0 })
  }, [refreshToken])

  useEffect(() => {
    if (!sessionUserExp) return
    let cancelled = false

    const expire = async () => {
      if (enableRefreshToken) {
        const refreshed = await refreshSession()
        if (refreshed || cancelled) return
      }
      markSessionExpired()
    }

    const remaining = sessionUserExp - Date.now()
    if (remaining <= 0) {
      void expire()
      return () => {
        cancelled = true
      }
    }

    const timer = window.setTimeout(() => void expire(), remaining)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [sessionUserExp, enableRefreshToken, refreshSession, markSessionExpired])

  useEffect(() => {
    const layers = resolveLayoutLayers({
      zIndex: appZIndex,
      isMobile,
      isSideMode,
      isMixedNav,
    })
    const style = document.documentElement.style
    style.setProperty('--app-z-index', String(layers.base))
    style.setProperty('--app-header-z-index', String(layers.header))
    style.setProperty('--app-sidebar-z-index', String(layers.sidebar))
    style.setProperty('--app-footer-z-index', String(layers.footer))
    style.setProperty('--app-mask-z-index', String(layers.mask))
    style.setProperty('--app-popup-z-index', String(layers.popup))
  }, [appZIndex, isMobile, isSideMode, isMixedNav])

  useEffect(() => {
    if (!sessionExpired || loginExpiredMode !== 'page') return

    resetAuth()
    toast.error(t('common.toast.sessionExpired'))
    navigate({
      to: '/sign-in',
      search: { redirect: location.href },
      replace: true,
    })
  }, [sessionExpired, loginExpiredMode, resetAuth, navigate, location.href, t])

  const handleSidebarHoverChange = useCallback(
    (hovered: boolean) => {
      window.clearTimeout(hoverTimer.current)

      if (!canExpandOnHover) {
        if (!hovered) setHoverExpanded(false)
        return
      }

      if (hovered) {
        setHoverExpanded(true)
        return
      }
      hoverTimer.current = window.setTimeout(() => setHoverExpanded(false), 120)
    },
    [canExpandOnHover]
  )

  const expandOnHoverActive = canExpandOnHover && hoverExpanded
  const sidebarOpen =
    collapsible === 'none' || !sidebarCollapsed || expandOnHoverActive

  const railOnly =
    sidebarCollapsed || (isHeaderMixed && !headerMixedNav.panelVisible)
  const reservedSidebarWidth = isTwoColumn
    ? railOnly
      ? MIXED_NAV_WIDTH
      : MIXED_NAV_WIDTH + sidebarWidth
    : sidebarWidth

  return (
    <SidebarProvider
      open={sidebarOpen}
      onOpenChange={(open) => setSidebarCollapsed(!open)}
      style={
        {
          '--sidebar-width': `${reservedSidebarWidth}px`,
          ...(isTwoColumn
            ? { '--sidebar-width-icon': `${MIXED_NAV_WIDTH}px` }
            : sidebarCollapsedShowTitle && collapsible === 'icon'
              ? { '--sidebar-width-icon': '3.75rem' }
              : {}),
          '--mixed-nav-width': `${MIXED_NAV_WIDTH}px`,
          '--mixed-nav-panel-width': `${sidebarWidth}px`,
          '--sidebar-top-offset': `${headerOffset}px`,
        } as React.CSSProperties
      }
    >
      <SkipToMain />
      <SidebarVisibilitySync hidden={hideSidebar} />
      {sidebarEnabled &&
        !contentMaximized &&
        !isHeaderNav &&
        !isFullContent &&
        !hideSidebar && (
          <AppSidebar
            hoverExpanded={expandOnHoverActive}
            onHoverChange={handleSidebarHoverChange}
          />
        )}
      <SidebarInset
        className={cn(
          'bg-background-deep',

          '@container/content',

          'has-data-[layout=fixed]:h-svh',

          'peer-data-[variant=inset]:has-data-[layout=fixed]:h-[calc(100svh-(var(--spacing)*4))]',

          contentMaximized && '[&>header]:hidden',

          headerOffset > 0 && 'pt-(--layout-header-height)'
        )}
      >
        <Header hideSidebar={hideSidebar}>
          <Breadcrumb />
          <HeaderWidgets />
        </Header>
        <Tabbar />
        <PageTransitionProvider pathname={location.pathname}>
          {TAB_KEEP_ALIVE_ENABLED ? (
            <TabKeepAliveView>{children ?? <Outlet />}</TabKeepAliveView>
          ) : (
            <TabPageSearchProvider
              value={location.search as Record<string, unknown>}
            >
              <Fragment key={refreshToken}>{children ?? <Outlet />}</Fragment>
            </TabPageSearchProvider>
          )}
        </PageTransitionProvider>
        <IframeRouterView />
        <ContentSpinner />
        <Footer />
      </SidebarInset>
      <LockScreen
        onBackToLogin={() =>
          navigate({
            to: '/sign-in',
            search: { redirect: location.href },
            replace: true,
          })
        }
      />
      <Watermark />
      <LoginExpiredModal
        onBackToLogin={() =>
          navigate({
            to: '/sign-in',
            search: { redirect: location.href },
            replace: true,
          })
        }
      />
      {enableCheckUpdates && <CheckUpdates />}
      {floatingPreferences && enablePreferences && (
        <ConfigDrawer triggerClassName='fixed top-1/2 right-0 z-[var(--app-z-index,50)] -translate-y-1/2 rounded-l-md rounded-r-none border bg-background shadow-md' />
      )}
      <GlobalShortcuts />
      <BackTop />
    </SidebarProvider>
  )
}
