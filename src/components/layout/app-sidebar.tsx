import { useCallback } from 'react'
import { useRouter } from '@tanstack/react-router'
import { ChevronsLeft, ChevronsRight, Pin, PinOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useThemePreferenceStore } from '@/stores/theme-preference-store'
import { cn } from '@/lib/utils'
import {
  MIXED_NAV_WIDTH,
  useEffectiveLayoutType,
  useLayout,
} from '@/context/layout-provider'
import { NavMenuProvider } from '@/context/nav-menu-provider'
import { useHeaderMixedNav } from '@/hooks/use-header-mixed-nav'
import { useMixedNav } from '@/hooks/use-mixed-nav'
import { useNavGroups } from '@/hooks/use-nav-groups'
import { Button } from '@/components/ui/button'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'
// import { AppTitle } from './app-title'
import { sidebarData } from './data/sidebar-data'
import { NavGroup } from './nav-group'
import { type Team } from './types'

/**
 * vben's `VbenLogo` (`@core/ui-kit/shadcn-ui/src/components/logo/logo.vue`):
 * a square brand icon plus a single-line bold title, icon-only while
 * collapsed (`gap-2 px-3` / collapsed `w-full p-0 justify-center`).
 */
function SidebarLogo({
  team,
  collapsed = false,
}: {
  collapsed?: boolean
  team?: Team
}) {
  const BrandLogo = team?.logo

  return (
    <div
      data-slot='sidebar-logo'
      className={cn(
        'flex h-full items-center overflow-hidden',
        collapsed ? 'w-full justify-center' : 'justify-start gap-2 px-3'
      )}
    >
      {BrandLogo && (
        <BrandLogo className='size-8 shrink-0' aria-hidden='true' />
      )}
      {!collapsed && (
        <span className='truncate text-lg font-semibold text-nowrap text-foreground'>
          {team?.name}
        </span>
      )}
    </div>
  )
}

/**
 * Thin strip on the sidebar's inline-end edge that resizes the sidebar width
 * on drag, mirroring vben's `sidebar.draggable` preference.
 */
function SidebarDragHandle() {
  const { sidebarWidth, setSidebarWidth } = useLayout()
  const { t } = useTranslation()

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0) return
      event.preventDefault()

      const startX = event.clientX
      const startWidth = sidebarWidth
      const rtl = document.documentElement.dir === 'rtl'
      const previousCursor = document.body.style.cursor
      const previousUserSelect = document.body.style.userSelect

      // Disable the sidebar width transition so dragging feels immediate.
      document.documentElement.classList.add('sidebar-resizing')
      document.body.style.cursor = 'col-resize'
      document.body.style.userSelect = 'none'

      const handlePointerMove = (moveEvent: PointerEvent) => {
        const delta = (moveEvent.clientX - startX) * (rtl ? -1 : 1)
        setSidebarWidth(startWidth + delta)
      }

      const handlePointerUp = () => {
        window.removeEventListener('pointermove', handlePointerMove)
        window.removeEventListener('pointerup', handlePointerUp)
        document.documentElement.classList.remove('sidebar-resizing')
        document.body.style.cursor = previousCursor
        document.body.style.userSelect = previousUserSelect
      }

      window.addEventListener('pointermove', handlePointerMove)
      window.addEventListener('pointerup', handlePointerUp)
    },
    [setSidebarWidth, sidebarWidth]
  )

  return (
    <div
      data-slot='sidebar-drag-handle'
      role='separator'
      aria-orientation='vertical'
      aria-label={t('common.settings.sidebarPreferences.draggable')}
      className='absolute inset-y-0 end-0 z-30 hidden w-1 cursor-col-resize touch-none select-none hover:bg-primary/60 md:block'
      onPointerDown={handlePointerDown}
    />
  )
}

type AppSidebarProps = {
  /** Temporarily expanded because the collapsed sidebar is hovered. */
  hoverExpanded?: boolean
  /** Reports hover enter/leave so the layout can implement `expandOnHover`. */
  onHoverChange?: (hovered: boolean) => void
}

/**
 * Collapse / pin buttons rendered at the bottom of the sidebar, mirroring
 * vben's `sidebar.buttons` preference (`collapsedButton` and `fixedButton`).
 */
function SidebarActionButtons() {
  const {
    collapsible,
    sidebarCollapsed,
    setSidebarCollapsed,
    sidebarExpandOnHover,
    setSidebarExpandOnHover,
    sidebarCollapsedButton,
    sidebarFixedButton,
  } = useLayout()
  const { isMobile } = useSidebar()
  const { t } = useTranslation()

  if (isMobile || collapsible === 'none') return null

  const showCollapseButton = sidebarCollapsedButton
  // vben hides the fixed button while the sidebar is collapsed.
  const showFixedButton = sidebarFixedButton && !sidebarCollapsed

  if (!showCollapseButton && !showFixedButton) return null

  // vben reserves a 42px strip at the bottom of the sidebar and pins both
  // actions to it (`bottom-2 left-3` / `bottom-2 right-3` in
  // `layout-sidebar.vue`), instead of laying them out in a padded footer row.
  return (
    <div className='relative h-[42px] shrink-0'>
      {showCollapseButton && (
        <button
          type='button'
          className='absolute bottom-2 left-3 z-10 flex size-6 cursor-pointer items-center justify-center rounded-sm bg-accent text-foreground/60 transition-colors hover:bg-accent/80 hover:text-foreground'
          aria-label={t('common.actions.toggleSidebar')}
          aria-pressed={sidebarCollapsed}
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        >
          {sidebarCollapsed ? (
            <ChevronsRight className='size-4' aria-hidden='true' />
          ) : (
            <ChevronsLeft className='size-4' aria-hidden='true' />
          )}
        </button>
      )}
      {showFixedButton && (
        <button
          type='button'
          className='absolute right-3 bottom-2 z-10 flex size-6 cursor-pointer items-center justify-center rounded-sm bg-accent text-foreground/60 transition-colors hover:bg-accent/80 hover:text-foreground'
          aria-label={
            sidebarExpandOnHover
              ? t('common.actions.unpinSidebar')
              : t('common.actions.pinSidebar')
          }
          aria-pressed={sidebarExpandOnHover}
          onClick={() => {
            setSidebarExpandOnHover(!sidebarExpandOnHover)
            setSidebarCollapsed(false)
          }}
        >
          {sidebarExpandOnHover ? (
            <Pin className='size-3.5' aria-hidden='true' />
          ) : (
            <PinOff className='size-3.5' aria-hidden='true' />
          )}
        </button>
      )}
    </div>
  )
}

/**
 * First column of vben's two-column layouts (`sidebar-mixed-nav` and
 * `header-mixed-nav`): a narrow rail listing the current root menus. Selecting
 * an entry switches the second column, matching vben's `LayoutMixedMenu`.
 */
function MixedNavRail({
  entries,
  onSelect,
  onExpand,
  dark,
}: {
  entries: {
    key: string
    label: string
    icon?: React.ElementType
    active: boolean
  }[]
  onSelect: (key: string) => void
  onExpand: () => void
  /** Applies the dark palette to the rail only (`semiDarkSidebar`). */
  dark?: boolean
}) {
  const { t } = useTranslation()
  const { sidebarCollapsed } = useLayout()
  const brand = sidebarData.teams[0]
  const BrandLogo = brand?.logo

  return (
    <div
      data-slot='mixed-nav-rail'
      data-sidebar-theme={dark ? 'dark' : 'light'}
      className={cn(
        'flex h-full w-(--mixed-nav-width) shrink-0 flex-col border-e border-sidebar-border bg-sidebar',
        dark && 'dark'
      )}
    >
      {/* vben sizes the sidebar logo slot to `headerHeight - 1` so the slot's
          bottom border lines up with the header's bottom border. */}
      <div className='flex h-[calc(var(--layout-header-height)-1px)] shrink-0 items-center justify-center border-b border-sidebar-border'>
        {BrandLogo && <BrandLogo className='size-8' aria-hidden='true' />}
      </div>
      <nav
        aria-label={t('common.actions.openNavigation')}
        className='flex min-h-0 flex-1 flex-col items-center gap-1 overflow-y-auto px-1 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
      >
        {entries.map((entry) => {
          const EntryIcon = entry.icon

          return (
            <button
              key={entry.key}
              type='button'
              data-active={entry.active ? 'true' : undefined}
              aria-pressed={entry.active}
              aria-label={t(entry.label)}
              title={t(entry.label)}
              onClick={() => onSelect(entry.key)}
              className={cn(
                'flex w-full flex-col items-center gap-1 rounded-md px-1 py-2 text-[10px] leading-tight transition-colors',
                entry.active
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground'
              )}
            >
              {EntryIcon && (
                <EntryIcon className='size-5 shrink-0' aria-hidden='true' />
              )}
              <span className='w-full truncate text-center'>
                {t(entry.label)}
              </span>
            </button>
          )
        })}
      </nav>
      {sidebarCollapsed && (
        <div className='flex h-10 shrink-0 items-center justify-center border-t border-sidebar-border'>
          <Button
            type='button'
            variant='ghost'
            size='icon'
            className='size-7 text-sidebar-foreground/60 hover:text-sidebar-foreground'
            aria-label={t('common.actions.toggleSidebar')}
            aria-pressed={false}
            onClick={onExpand}
          >
            <ChevronsRight className='size-4' aria-hidden='true' />
          </Button>
        </div>
      )}
    </div>
  )
}

export function AppSidebar({
  hoverExpanded = false,
  onHoverChange,
}: AppSidebarProps = {}) {
  const {
    autoActivateChild,
    collapsible,
    variant,
    sidebarDraggable,
    sidebarCollapsed,
    setSidebarCollapsed,
    navigationSplit,
  } = useLayout()
  const layoutType = useEffectiveLayoutType()
  const mixedNav = useMixedNav()
  const headerMixedNav = useHeaderMixedNav()
  const visibleGroups = useNavGroups()
  const { history } = useRouter()
  const { state, isMobile } = useSidebar()
  const semiDarkSidebar = useThemePreferenceStore(
    (state) => state.semiDarkSidebar
  )
  const semiDarkSidebarSub = useThemePreferenceStore(
    (state) => state.semiDarkSidebarSub
  )
  const isMixedNav = layoutType === 'mixed-nav'
  // vben's two-column presets (`sidebar-mixed-nav` / `header-mixed-nav`)
  // render a root-menu rail plus the selected root's submenu.
  const isSidebarMixed = layoutType === 'sidebar-mixed-nav'
  // `header-mixed-nav` moves the root menus into the header, so the rail lists
  // the selected root's menus and the second column lists their children.
  const isHeaderMixed = layoutType === 'header-mixed-nav'
  const isTwoColumn = isSidebarMixed || isHeaderMixed
  // `header-sidebar-nav` renders the logo in the full-width header, so the
  // sidebar has no logo area (vben's `sidebarHeaderHeight` is 0).
  const isHeaderSidebarNav = layoutType === 'header-sidebar-nav'
  // vben splits the mixed menu only when `navigation.split` is enabled, so with
  // it disabled the sidebar keeps the complete navigation tree.
  const mixedSplit = isMixedNav && navigationSplit
  const splitNav = mixedSplit || isSidebarMixed
  const navGroups = splitNav
    ? [mixedNav.activeGroup].filter(Boolean)
    : isHeaderMixed
      ? headerMixedNav.panelVisible && headerMixedNav.activeItem
        ? [
            {
              title: headerMixedNav.activeItem.title,
              items: headerMixedNav.panelItems,
            },
          ]
        : []
      : visibleGroups
  const railEntries = isHeaderMixed
    ? headerMixedNav.railItems.map((item) => ({
        key: item.title,
        label: item.title,
        icon: item.icon ?? item.items?.find((sub) => sub.icon)?.icon,
        active: item.title === headerMixedNav.activeItem?.title,
      }))
    : visibleGroups.map((group) => ({
        key: group.title,
        label: group.title,
        icon: group.items.find((item) => item.icon)?.icon,
        active: group.title === mixedNav.activeGroup?.title,
      }))
  const canDrag =
    sidebarDraggable &&
    !isMobile &&
    state === 'expanded' &&
    !(isTwoColumn && sidebarCollapsed) &&
    collapsible !== 'none'

  const handleSelectGroup = (groupTitle: string) => {
    mixedNav.selectGroup(groupTitle)
    if (!autoActivateChild) return

    const target = mixedNav.resolveGroupTarget(groupTitle)
    if (target) history.push(target)
  }

  const handleRailSelect = (key: string) => {
    if (isHeaderMixed) {
      headerMixedNav.handleSelectItem(key)
      return
    }
    handleSelectGroup(key)
  }

  // While collapsed, vben overlays the submenu column on top of the content
  // when `sidebar.expandOnHover` is enabled.
  const showPanel = isTwoColumn
    ? (state === 'expanded' || hoverExpanded) &&
      (!isHeaderMixed || headerMixedNav.panelVisible)
    : true
  const panelOverlay = isTwoColumn && sidebarCollapsed

  return (
    <Sidebar
      collapsible={collapsible}
      variant={variant}
      // vben themes the two columns independently (`semiDarkSidebar` for the
      // rail, `semiDarkSidebarSub` for the submenu), so the container stays
      // light and the dark palette is applied per column below.
      theme={!isTwoColumn && semiDarkSidebar ? 'dark' : 'light'}
      hoverExpanded={hoverExpanded}
      onMouseEnter={() => onHoverChange?.(true)}
      onMouseLeave={() => onHoverChange?.(false)}
    >
      {isTwoColumn ? (
        <div className='flex h-full min-h-0 w-full min-w-0'>
          <MixedNavRail
            entries={railEntries}
            onSelect={handleRailSelect}
            onExpand={() => setSidebarCollapsed(false)}
            dark={semiDarkSidebar}
          />
          {showPanel && (
            <div
              data-slot='mixed-nav-panel'
              data-sidebar-theme={semiDarkSidebarSub ? 'dark' : 'light'}
              style={
                panelOverlay ? { insetInlineStart: MIXED_NAV_WIDTH } : undefined
              }
              className={cn(
                'flex h-full min-w-0 flex-col bg-sidebar',
                semiDarkSidebarSub && 'dark',
                panelOverlay
                  ? 'fixed inset-y-0 z-50 w-(--mixed-nav-panel-width) border-s border-sidebar-border shadow-xl'
                  : 'flex-1'
              )}
            >
              <SidebarHeader className='h-[calc(var(--layout-header-height)-1px)] justify-center px-1 py-0'>
                {/* vben's `side-extra-title` slot renders the full logo. */}
                <SidebarLogo team={sidebarData.teams[0]} />
              </SidebarHeader>
              <SidebarContent>
                <NavMenuProvider>
                  {navGroups.map((props) => (
                    <NavGroup key={props.title} {...props} hideLabel />
                  ))}
                </NavMenuProvider>
              </SidebarContent>
              <SidebarFooter className='relative h-[42px] shrink-0 gap-0 p-0'>
                <SidebarActionButtons />
              </SidebarFooter>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* vben renders the logo in the full-width header for
              `header-sidebar-nav` and `mixed-nav`, so the sidebar has no logo
              area there (`sidebarHeaderHeight` is 0). */}
          {!mixedSplit && !isHeaderSidebarNav && !isMixedNav && (
            <SidebarHeader className='h-[calc(var(--layout-header-height)-1px)] justify-center px-1 py-0'>
              {/* vben collapses the logo to an icon while the sidebar is
                  icon-only (`logoCollapsed` in `basic/layout.vue`). */}
              <SidebarLogo
                team={sidebarData.teams[0]}
                collapsed={state === 'collapsed' && !isMobile}
              />
            </SidebarHeader>
          )}
          <SidebarContent>
            <NavMenuProvider>
              {navGroups.map((props) => (
                <NavGroup key={props.title} {...props} hideLabel={mixedSplit} />
              ))}
            </NavMenuProvider>
          </SidebarContent>
          <SidebarFooter className='relative h-[42px] shrink-0 gap-0 p-0'>
            <SidebarActionButtons />
          </SidebarFooter>
        </>
      )}
      {!isTwoColumn && <SidebarRail />}
      {canDrag && <SidebarDragHandle />}
    </Sidebar>
  )
}
