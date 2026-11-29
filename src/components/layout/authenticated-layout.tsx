import { useCallback, useEffect, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigate } from '@tanstack/react-router'
import { useAppPreferenceStore } from '@/stores/app-preference-store'
import { useHeaderPreferenceStore } from '@/stores/header-preference-store'
import { useTabbarStore } from '@/stores/tabbar-store'
import {
  resolveWidgetPosition,
  useWidgetPreferenceStore,
} from '@/stores/widget-preference-store'
import { LAYOUT_HEADER_HEIGHT } from '@/lib/layout-metrics'
import { cn } from '@/lib/utils'
import {
  LayoutProvider,
  MIXED_NAV_WIDTH,
  useEffectiveLayoutType,
  useLayout,
} from '@/context/layout-provider'
import { PageTransitionProvider } from '@/context/page-transition-provider'
import { SearchProvider } from '@/context/search-provider'
import { useHeaderMixedNav } from '@/hooks/use-header-mixed-nav'
import { useIsMobile } from '@/hooks/use-mobile'
import { useWidgetPositionContext } from '@/hooks/use-widget-position'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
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
import { Tabbar } from '@/components/layout/tabbar'
import { LockScreen } from '@/components/lock-screen'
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

function AuthenticatedLayoutContent({ children }: AuthenticatedLayoutProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const isMobile = useIsMobile()
  const refreshToken = useTabbarStore((state) => state.refreshToken)
  const contentMaximized = useTabbarStore((state) => state.contentMaximized)
  const enableCheckUpdates = useAppPreferenceStore(
    (state) => state.enableCheckUpdates
  )
  const headerEnabled = useHeaderPreferenceStore((state) => state.enabled)
  const headerHidden = useHeaderPreferenceStore((state) => state.hidden)
  const preferencesPosition = useWidgetPreferenceStore(
    (state) => state.position.preferences
  )
  const widgetPositionContext = useWidgetPositionContext()
  // vben floats the preferences button on the right edge for `fixed` and for
  // `auto` when the current layout has no header nav.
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

  // vben's `header-nav` layout hides the sidebar on desktop and moves the menu
  // into the header. `mixed-nav` keeps the sidebar for the selected root menu.
  // `full-content` hides the sidebar and header region entirely.
  const isHeaderNav = effectiveLayout === 'header-nav'
  const isFullContent = effectiveLayout === 'full-content'
  // vben's `sidebar-mixed-nav` renders a root-menu rail plus a submenu column.
  const isSidebarMixed = effectiveLayout === 'sidebar-mixed-nav'
  // `header-mixed-nav` moves the root menus into the header and keeps the
  // two-column sidebar for the selected root's menus.
  const isHeaderMixed = effectiveLayout === 'header-mixed-nav'
  const headerMixedNav = useHeaderMixedNav()
  // `header-sidebar-nav` spans a full-width header over the sidebar, so the
  // sidebar starts below the header and the content is pushed down to match.
  const isHeaderSidebarNav = effectiveLayout === 'header-sidebar-nav'
  const headerOffset =
    isHeaderSidebarNav && headerEnabled && !headerHidden && !contentMaximized
      ? LAYOUT_HEADER_HEIGHT
      : 0

  // vben expands a collapsed icon sidebar as an overlay while it is hovered.
  // The two-column layouts also overlay their submenu column on hover.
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

  // vben's tabbar refresh only re-creates the router view (`renderRouteView`),
  // which resets the scrolling area of a `fixed` page. Pages that scroll the
  // window need an explicit reset; the first render is skipped so a browser
  // reload keeps its restored scroll position.
  const lastRefreshToken = useRef(refreshToken)
  useEffect(() => {
    if (refreshToken === lastRefreshToken.current) return
    lastRefreshToken.current = refreshToken
    window.scrollTo({ top: 0 })
  }, [refreshToken])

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
      // Small delay so moving into a tooltip or submenu does not collapse.
      hoverTimer.current = window.setTimeout(() => setHoverExpanded(false), 120)
    },
    [canExpandOnHover]
  )

  const expandOnHoverActive = canExpandOnHover && hoverExpanded
  // `none` has no collapsed state, matching vben's non-collapsible sidebar.
  const sidebarOpen =
    collapsible === 'none' || !sidebarCollapsed || expandOnHoverActive

  // The two-column layouts keep the rail visible while collapsed, matching
  // vben's `getSidebarWidth`. `header-mixed-nav` also drops the submenu column
  // when the selected menu has no children.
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
          // vben's collapsed sidebar keeps a wider icon rail (60px) when the
          // menu titles are shown below the icons.
          ...(sidebarCollapsedShowTitle && collapsible === 'icon'
            ? { '--sidebar-width-icon': '3.75rem' }
            : {}),
          // Rails of the two-column layouts (`sidebar-mixed-nav`).
          '--mixed-nav-width': `${MIXED_NAV_WIDTH}px`,
          '--mixed-nav-panel-width': `${sidebarWidth}px`,
          // `header-sidebar-nav` starts the sidebar below the full-width header,
          // matching vben's `sidebarMarginTop`.
          '--sidebar-top-offset': isHeaderSidebarNav
            ? `${LAYOUT_HEADER_HEIGHT}px`
            : '0px',
        } as React.CSSProperties
      }
    >
      <SkipToMain />
      {sidebarEnabled &&
        !contentMaximized &&
        !isHeaderNav &&
        !isFullContent && (
          <AppSidebar
            hoverExpanded={expandOnHoverActive}
            onHoverChange={handleSidebarHoverChange}
          />
        )}
      <SidebarInset
        className={cn(
          // vben paints the scroll region behind the page with
          // `--background-deep`, so cards stand out from the content surface.
          'bg-background-deep',

          // Set content container, so we can use container queries
          '@container/content',

          // If layout is fixed, set the height
          // to 100svh to prevent overflow
          'has-data-[layout=fixed]:h-svh',

          // If layout is fixed and sidebar is inset,
          // set the height to 100svh - spacing (total margins) to prevent overflow
          'peer-data-[variant=inset]:has-data-[layout=fixed]:h-[calc(100svh-(var(--spacing)*4))]',

          // Content maximize mode hides the page header, keeping only the tabbar
          contentMaximized && '[&>header]:hidden',

          // `header-sidebar-nav` renders a fixed full-width header, so the
          // inset content starts below it.
          headerOffset > 0 && 'pt-(--layout-header-height)'
        )}
      >
        {/*
          vben's `BasicLayout` renders the header, the tabbar and the layout
          footer once, outside the router view, so navigating never remounts
          them (header widget state, tabbar scroll position and the header
          scroll listeners survive a route change).
        */}
        <Header>
          <Breadcrumb />
          <HeaderWidgets />
        </Header>
        <Tabbar />
        {/* The refresh action re-creates only the router view (vben keeps the
            shell, the tabbar and the embedded pages mounted). */}
        <PageTransitionProvider
          key={refreshToken}
          pathname={location.pathname}
        >
          {children ?? <Outlet />}
        </PageTransitionProvider>
        {/* vben keeps every embedded page alive outside the router view. */}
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
      {enableCheckUpdates && <CheckUpdates />}
      {floatingPreferences && (
        <ConfigDrawer triggerClassName='fixed top-1/2 right-0 z-50 -translate-y-1/2 rounded-l-md rounded-r-none border bg-background shadow-md' />
      )}
      <GlobalShortcuts />
      <BackTop />
    </SidebarProvider>
  )
}
