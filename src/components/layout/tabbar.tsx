import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useLocation, useRouter } from '@tanstack/react-router'
import {
  ArrowLeftToLine,
  ArrowRightLeft,
  ArrowRightToLine,
  ChevronsLeft,
  ChevronsRight,
  ExternalLink,
  FoldHorizontal,
  Fullscreen,
  LayoutGrid,
  Minimize2,
  Pin,
  PinOff,
  RotateCw,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useHeaderPreferenceStore } from '@/stores/header-preference-store'
import {
  type TabbarStyleType,
  useTabbarPreferenceStore,
} from '@/stores/tabbar-preference-store'
import { HOME_TAB, type TabItem, useTabbarStore } from '@/stores/tabbar-store'
import { getIframeSrc } from '@/lib/iframe-routes'
import { getNavMeta } from '@/lib/nav-meta'
import {
  getFallbackTabTitle,
  getTabIcon,
  getTabTitleKey,
} from '@/lib/tab-title'
import { cn } from '@/lib/utils'
import { useEffectiveLayoutType } from '@/context/layout-provider'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

/**
 * Tailwind classes for each tab item, mirroring vben's `tabbar.styleType`.
 *
 * - `chrome`: rounded top tabs with a subtle primary tint when active.
 * - `card`: separated rounded cards with a border.
 * - `plain`: full-height bordered segments.
 * - `brisk`: full-height segments with an animated bottom indicator.
 */
function getTabItemClasses(
  styleType: TabbarStyleType,
  active: boolean,
  first: boolean
) {
  const base =
    'group relative flex max-w-44 shrink-0 items-center text-sm transition-colors'
  const styles: Record<
    TabbarStyleType,
    { item: string; active: string; inactive: string }
  > = {
    chrome: {
      item: 'h-8 rounded-t-md px-2',
      active:
        'bg-primary/15 text-primary dark:bg-accent dark:text-accent-foreground',
      inactive:
        'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
    },
    // vben renders `card` tabs as separated cards: inset by 8px from the
    // left, 6px shorter than the tabbar and bordered on every side.
    card: {
      item: 'ms-2 h-[calc(100%-6px)] rounded-md border border-border transition-all',
      active: 'bg-primary/15 dark:bg-accent',
      inactive: 'hover:bg-accent',
    },
    // `plain` and `brisk` are full-height segments divided by a border on the
    // left of every tab but the first, plus a closing border on the last tab.
    plain: {
      item: cn('h-full border-border', !first && 'border-s', 'last:border-e'),
      active: 'bg-primary/15 dark:bg-accent',
      inactive: 'hover:bg-accent',
    },
    brisk: {
      item: cn(
        "h-full border-border after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 after:ease-out after:content-['']",
        !first && 'border-s',
        'last:border-e'
      ),
      active: 'bg-primary/15 after:scale-x-100 dark:bg-accent',
      inactive: 'hover:bg-accent hover:after:scale-x-100',
    },
  }

  const style = styles[styleType] ?? styles.chrome
  return cn(base, style.item, active ? style.active : style.inactive)
}

/**
 * Tabbar tool button (more / refresh / maximize). vben renders these as
 * full-height segments separated by a left border instead of rounded icons.
 */
const TOOL_BUTTON_CLASS =
  'flex h-full cursor-pointer items-center border-s border-border px-2 text-muted-foreground hover:bg-muted hover:text-foreground'

type TabAction = {
  key: string
  label: string
  icon: LucideIcon
  disabled?: boolean
  /** vben renders the divider *after* the item with `separator: true`. */
  separatorAfter?: boolean
  onSelect: () => void
}

export function Tabbar() {
  const { href, pathname } = useLocation()
  const { history, invalidate } = useRouter()
  const { t } = useTranslation()

  // The tabbar sits right below the header, so it follows the header's
  // scroll behaviour instead of exposing its own positioning props.
  const headerEnabled = useHeaderPreferenceStore((state) => state.enabled)
  const headerMode = useHeaderPreferenceStore((state) => state.mode)
  const headerHidden = useHeaderPreferenceStore((state) => state.hidden)
  const layoutType = useEffectiveLayoutType()

  const {
    enabled: tabbarEnabled,
    showIcon,
    showMore,
    showMaximize,
    showRefresh,
    wheelable,
    draggable,
    middleClickToClose,
    styleType,
  } = useTabbarPreferenceStore()

  const tabs = useTabbarStore((state) => state.tabs)
  const addTab = useTabbarStore((state) => state.addTab)
  const initAffixTabs = useTabbarStore((state) => state.initAffixTabs)
  const closeTab = useTabbarStore((state) => state.closeTab)
  const closeOthers = useTabbarStore((state) => state.closeOthers)
  const closeLeft = useTabbarStore((state) => state.closeLeft)
  const closeRight = useTabbarStore((state) => state.closeRight)
  const closeAll = useTabbarStore((state) => state.closeAll)
  const togglePin = useTabbarStore((state) => state.togglePin)
  const sortTabs = useTabbarStore((state) => state.sortTabs)
  const refresh = useTabbarStore((state) => state.refresh)
  const contentMaximized = useTabbarStore((state) => state.contentMaximized)
  const setContentMaximized = useTabbarStore(
    (state) => state.setContentMaximized
  )

  // vben renders the tabbar inside the fixed header wrapper, so it follows the
  // header mode even when the header itself is hidden. Content maximize mode
  // keeps the tabbar visible while the header is hidden. `mixed-nav` always
  // fixes its header (`headerFixed` in `vben-layout.vue`), so the tabbar stays
  // pinned below it regardless of `header.mode`.
  const sticky = headerMode !== 'static' || layoutType === 'mixed-nav'
  const hiddenWithScroll =
    !contentMaximized &&
    headerEnabled &&
    headerHidden &&
    (headerMode === 'auto' || headerMode === 'auto-scroll')

  const [contextMenu, setContextMenu] = useState<{
    key: string
    x: number
    y: number
  } | null>(null)

  // Key of the tab currently being dragged, used for reordering.
  // A ref keeps the value available to the synchronous drag handlers,
  // while the state drives the visual feedback.
  const draggingKeyRef = useRef<string | null>(null)
  const [draggingKey, setDraggingKey] = useState<string | null>(null)

  const scrollRef = useRef<HTMLDivElement>(null)

  // vben's `TabsView` measures the tab strip and only renders the scroll
  // arrows while the tabs overflow the visible area.
  const [overflowing, setOverflowing] = useState(false)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(true)

  const updateScrollState = useCallback(() => {
    const element = scrollRef.current
    if (!element) return

    const maxScroll = element.scrollWidth - element.clientWidth
    // `scrollLeft` is negative in RTL, so compare on the absolute value.
    const scrollLeft = Math.abs(element.scrollLeft)

    setOverflowing(maxScroll > 1)
    setAtStart(scrollLeft <= 1)
    setAtEnd(scrollLeft >= maxScroll - 1)
  }, [])

  useEffect(() => {
    // vben initializes affix tabs from the route metadata before the first tab.
    initAffixTabs()
    const meta = getNavMeta(pathname)
    // vben's `meta.hideInTab`: the page still renders, it just owns no tab.
    if (meta?.hideInTab) return
    addTab({
      key: href,
      path: pathname,
      titleKey: getTabTitleKey(pathname),
      iframeSrc: getIframeSrc(pathname),
      affix: meta?.affixTab,
      routeKey: meta?.url,
      maxNumOfOpenTab: meta?.maxNumOfOpenTab,
    })
  }, [addTab, href, initAffixTabs, pathname])

  useEffect(() => {
    if (!contextMenu) return

    const close = () => setContextMenu(null)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', close)
    }
  }, [contextMenu])

  // Keep the overflow state in sync with the tab count and the strip width.
  useEffect(() => {
    updateScrollState()

    const element = scrollRef.current
    const observer = new ResizeObserver(updateScrollState)
    if (element) observer.observe(element)
    window.addEventListener('resize', updateScrollState)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', updateScrollState)
    }
  }, [styleType, tabs.length, updateScrollState])

  // vben scrolls the activated tab into view whenever it changes.
  useEffect(() => {
    const element = scrollRef.current
    if (!element) return
    if (element.scrollWidth <= element.clientWidth) return

    const activeTabElement = element.querySelector<HTMLElement>(
      '[data-tab-active="true"]'
    )
    if (!activeTabElement) return

    requestAnimationFrame(() => {
      activeTabElement.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'start',
      })
    })
  }, [href, styleType, tabs.length])

  const getTitle = useCallback(
    (tab: TabItem) =>
      tab.titleKey ? t(tab.titleKey) : getFallbackTabTitle(tab.path),
    [t]
  )

  const activeTab = useMemo(
    () =>
      tabs.find((tab) => tab.key === href) ?? tabs[tabs.length - 1] ?? HOME_TAB,
    [href, tabs]
  )

  const navigateTo = useCallback((key: string) => history.push(key), [history])

  const ensureActive = useCallback(
    (fallbackKey: string) => {
      if (!useTabbarStore.getState().tabs.some((tab) => tab.key === href)) {
        navigateTo(fallbackKey)
      }
    },
    [href, navigateTo]
  )

  const handleClose = useCallback(
    (key: string) => {
      const nextKey = closeTab(key)
      if (key === href && nextKey) navigateTo(nextKey)
    },
    [closeTab, href, navigateTo]
  )

  const handleCloseOthers = useCallback(
    (key: string) => {
      closeOthers(key)
      ensureActive(key)
    },
    [closeOthers, ensureActive]
  )

  const handleCloseLeft = useCallback(
    (key: string) => {
      closeLeft(key)
      ensureActive(key)
    },
    [closeLeft, ensureActive]
  )

  const handleCloseRight = useCallback(
    (key: string) => {
      closeRight(key)
      ensureActive(key)
    },
    [closeRight, ensureActive]
  )

  const handleCloseAll = useCallback(() => {
    const nextKey = closeAll()
    ensureActive(nextKey)
  }, [closeAll, ensureActive])

  const handleRefresh = useCallback(() => {
    refresh()
    void invalidate()
  }, [invalidate, refresh])

  const handleWheel = useCallback(
    (event: React.WheelEvent<HTMLElement>) => {
      const element = scrollRef.current
      if (!element || !event.deltaY) return
      // vben multiplies the wheel delta so a single notch moves a few tabs.
      element.scrollLeft += event.deltaY * 3
      updateScrollState()
    },
    [updateScrollState]
  )

  // Scrolls the strip by roughly one viewport, keeping a small overlap so the
  // neighbouring tab stays visible, matching vben's `scrollDirection`.
  const scrollTabs = useCallback((direction: 'start' | 'end') => {
    const element = scrollRef.current
    if (!element) return

    const distance = Math.max(element.clientWidth - 150, 150)
    element.scrollBy({
      behavior: 'smooth',
      left: direction === 'start' ? -distance : distance,
    })
  }, [])

  const handleDragStart = useCallback(
    (event: React.DragEvent<HTMLElement>, key: string) => {
      if (!draggable) return
      draggingKeyRef.current = key
      setDraggingKey(key)
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('text/plain', key)
    },
    [draggable]
  )

  const handleDragOver = useCallback(
    (event: React.DragEvent<HTMLElement>, key: string) => {
      const dragging = draggingKeyRef.current
      if (!draggable || !dragging || dragging === key) return
      event.preventDefault()
      event.dataTransfer.dropEffect = 'move'
    },
    [draggable]
  )

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLElement>, key: string) => {
      const dragging = draggingKeyRef.current
      if (!draggable || !dragging || dragging === key) return
      event.preventDefault()
      sortTabs(dragging, key)
      draggingKeyRef.current = null
      setDraggingKey(null)
    },
    [draggable, sortTabs]
  )

  const handleDragEnd = useCallback(() => {
    draggingKeyRef.current = null
    setDraggingKey(null)
  }, [])

  const buildActions = useCallback(
    (tab: TabItem): TabAction[] => {
      const index = tabs.findIndex((item) => item.key === tab.key)
      const hasClosableBefore = tabs.some((item, i) => i < index && !item.affix)
      const hasClosableOthers = tabs.some(
        (item) => item.key !== tab.key && !item.affix
      )
      // vben's `getTabDisableState`: the reload / close-left / close-right /
      // close-other actions only apply to the currently active tab, and the
      // plain close and close-all actions are disabled while a single tab
      // remains.
      const isCurrentTab = tab.key === activeTab.key
      const singleTab = tabs.length <= 1

      return [
        {
          key: 'close',
          label: t('common.tabbar.close'),
          icon: X,
          disabled: tab.affix || singleTab,
          onSelect: () => handleClose(tab.key),
        },
        {
          key: 'pin',
          label: tab.affix ? t('common.tabbar.unpin') : t('common.tabbar.pin'),
          icon: tab.affix ? PinOff : Pin,
          onSelect: () => togglePin(tab.key),
        },
        {
          key: 'maximize',
          label: contentMaximized
            ? t('common.tabbar.restoreMaximize')
            : t('common.tabbar.maximize'),
          icon: contentMaximized ? Minimize2 : Fullscreen,
          onSelect: () => {
            if (!contentMaximized) navigateTo(tab.key)
            setContentMaximized(!contentMaximized)
          },
        },
        {
          key: 'reload',
          label: t('common.tabbar.reload'),
          icon: RotateCw,
          disabled: !isCurrentTab,
          onSelect: handleRefresh,
        },
        {
          key: 'open-in-new-window',
          label: t('common.tabbar.openInNewWindow'),
          icon: ExternalLink,
          separatorAfter: true,
          onSelect: () => window.open(tab.key, '_blank'),
        },
        {
          key: 'close-left',
          label: t('common.tabbar.closeLeft'),
          icon: ArrowLeftToLine,
          disabled: !isCurrentTab || !hasClosableBefore,
          onSelect: () => handleCloseLeft(tab.key),
        },
        {
          key: 'close-right',
          label: t('common.tabbar.closeRight'),
          icon: ArrowRightToLine,
          disabled: !isCurrentTab || index === tabs.length - 1,
          separatorAfter: true,
          onSelect: () => handleCloseRight(tab.key),
        },
        {
          key: 'close-others',
          label: t('common.tabbar.closeOthers'),
          icon: FoldHorizontal,
          disabled: !isCurrentTab || !hasClosableOthers,
          onSelect: () => handleCloseOthers(tab.key),
        },
        {
          key: 'close-all',
          label: t('common.tabbar.closeAll'),
          icon: ArrowRightLeft,
          disabled: singleTab,
          onSelect: handleCloseAll,
        },
      ]
    },
    [
      activeTab,
      contentMaximized,
      handleClose,
      handleCloseAll,
      handleCloseLeft,
      handleCloseOthers,
      handleCloseRight,
      handleRefresh,
      navigateTo,
      setContentMaximized,
      t,
      tabs,
      togglePin,
    ]
  )

  const contextTab = contextMenu
    ? tabs.find((tab) => tab.key === contextMenu.key)
    : undefined

  if (!tabbarEnabled) return null
  // `full-content` hides the header region, including the tabbar.
  if (layoutType === 'full-content') return null

  return (
    <div
      data-slot='tabbar'
      data-style-type={styleType}
      className={cn(
        // Height matches vben's default `tabbar.height` (38px). vben paints the
        // strip with the solid page background instead of a translucent blur.
        'z-30 flex h-(--layout-tabbar-height) w-full shrink-0 items-center border-b bg-background',
        sticky && 'sticky transition-transform duration-150',
        sticky &&
          (headerEnabled && !contentMaximized
            ? 'top-(--layout-header-height)'
            : 'top-0'),
        hiddenWithScroll &&
          '-translate-y-[calc(var(--layout-header-height)+100%)]'
      )}
    >
      {overflowing && (
        <button
          type='button'
          aria-label={t('common.tabbar.scrollLeft')}
          aria-disabled={atStart}
          onClick={() => scrollTabs('start')}
          className={cn(
            'flex h-full shrink-0 items-center border-e border-border px-2',
            atStart
              ? 'pointer-events-none opacity-30'
              : 'cursor-pointer text-muted-foreground hover:bg-muted'
          )}
        >
          <ChevronsLeft className='size-4' aria-hidden='true' />
        </button>
      )}
      <div
        ref={scrollRef}
        role='tablist'
        aria-label={t('common.tabbar.ariaLabel')}
        className='flex h-full min-w-0 flex-1 items-center overflow-x-auto pr-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
        onWheel={wheelable ? handleWheel : undefined}
        onScroll={() => {
          updateScrollState()
          if (contextMenu) setContextMenu(null)
        }}
      >
        {tabs.map((tab, index) => {
          const active = tab.key === href
          const TabIcon = getTabIcon(tab.path)
          const title = getTitle(tab)
          const chrome = styleType === 'chrome'
          // vben renders the close / unpin icon only while several tabs are open.
          const showTabActions = tabs.length > 1
          // The active tab's background is drawn on top of its neighbours.
          const activeZIndex = active && 'z-[2]'
          // The divider belongs to the gap before the tab, so it disappears when
          // the previous tab is active or when this tab is hovered.
          const previousActive = tabs[index - 1]?.key === href

          return (
            <div
              key={tab.key}
              data-tab-active={active ? 'true' : undefined}
              draggable={draggable && !tab.affix}
              onDragStart={(event) => handleDragStart(event, tab.key)}
              onDragOver={(event) => handleDragOver(event, tab.key)}
              onDrop={(event) => handleDrop(event, tab.key)}
              onDragEnd={handleDragEnd}
              className={cn(
                'group relative flex max-w-44 shrink-0 items-center text-sm transition-colors',
                chrome
                  ? cn('-mr-3 h-full cursor-pointer select-none', activeZIndex)
                  : getTabItemClasses(styleType, active, index === 0),
                draggingKey === tab.key && 'opacity-50'
              )}
              onContextMenu={(event) => {
                event.preventDefault()
                setContextMenu({
                  key: tab.key,
                  x: event.clientX,
                  y: event.clientY,
                })
              }}
              onAuxClick={(event) => {
                if (middleClickToClose && event.button === 1 && !tab.affix) {
                  event.preventDefault()
                  handleClose(tab.key)
                }
              }}
            >
              {chrome && (
                <>
                  {/* Divider drawn in the gap between two inactive tabs. */}
                  {index !== 0 && (
                    <span
                      aria-hidden='true'
                      className={cn(
                        'absolute top-1/2 left-[7px] z-0 h-4 w-px -translate-y-1/2 bg-border transition-opacity duration-150',
                        (active || previousActive) && 'opacity-0',
                        !active && 'group-hover:opacity-0'
                      )}
                    />
                  )}
                  {/*
                    vben's chrome tab paints its own background layer: a rounded
                    top area plus two 7px round joins (SVG notches) that blend the
                    tab into the tabbar edge.
                  */}
                  <span
                    aria-hidden='true'
                    className={cn(
                      'pointer-events-none absolute inset-0 z-0 px-[6px] transition-[padding] duration-150',
                      !active && 'group-hover:pb-0.5'
                    )}
                  >
                    <span
                      className={cn(
                        'block h-full transition-all duration-150',
                        active
                          ? 'rounded-tl-[7px] rounded-tr-[7px] bg-primary/15 dark:bg-accent'
                          : 'rounded-md group-hover:mx-0.5 group-hover:bg-accent'
                      )}
                    />
                    <svg
                      width='7'
                      height='7'
                      className={cn(
                        'absolute bottom-0 -left-px transition-colors duration-150',
                        active
                          ? 'fill-primary/15 dark:fill-accent'
                          : 'fill-transparent'
                      )}
                    >
                      <path d='M 0 7 A 7 7 0 0 0 7 0 L 7 7 Z' />
                    </svg>
                    <svg
                      width='7'
                      height='7'
                      className={cn(
                        'absolute -right-px bottom-0 transition-colors duration-150',
                        active
                          ? 'fill-primary/15 dark:fill-accent'
                          : 'fill-transparent'
                      )}
                    >
                      <path d='M 0 0 A 7 7 0 0 0 7 7 L 0 7 Z' />
                    </svg>
                  </span>
                  {/* Close / unpin icon pinned to the right edge of the tab. */}
                  <span className='absolute top-1/2 right-[7px] z-10 -translate-y-1/2'>
                    {showTabActions && !tab.affix && (
                      <button
                        type='button'
                        aria-label={t('common.tabbar.closeTab', { title })}
                        className='flex size-4 cursor-pointer items-center justify-center rounded-full text-accent-foreground/80 transition-colors hover:bg-accent hover:text-accent-foreground'
                        onClick={(event) => {
                          event.stopPropagation()
                          handleClose(tab.key)
                        }}
                      >
                        <X className='size-3' />
                      </button>
                    )}
                    {showTabActions && tab.affix && (
                      <button
                        type='button'
                        aria-label={t('common.tabbar.unpinTab', { title })}
                        className='flex size-4 cursor-pointer items-center justify-center rounded-full text-accent-foreground/80 transition-colors hover:bg-accent hover:text-accent-foreground'
                        onClick={(event) => {
                          event.stopPropagation()
                          togglePin(tab.key)
                        }}
                      >
                        <Pin className='size-3.5' />
                      </button>
                    )}
                  </span>
                  <button
                    type='button'
                    role='tab'
                    aria-selected={active}
                    className={cn(
                      'relative z-[2] mx-[14px] flex h-full min-w-0 items-center overflow-hidden rounded-t-[5px] pr-4 pl-2 whitespace-nowrap outline-none',
                      active
                        ? 'text-primary dark:text-accent-foreground'
                        : 'text-accent-foreground'
                    )}
                    onClick={() => !active && navigateTo(tab.key)}
                  >
                    {showIcon && TabIcon && (
                      <TabIcon
                        className='mr-1 size-4 shrink-0'
                        aria-hidden='true'
                      />
                    )}
                    <span className='truncate'>{title}</span>
                  </button>
                </>
              )}
              {!chrome && (
                <>
                  <button
                    type='button'
                    role='tab'
                    aria-selected={active}
                    className={cn(
                      // vben's non-chrome tabs share one inner container with
                      // 12px / 16px horizontal margins and 12px trailing
                      // padding, leaving room for the close / pin icon.
                      'mx-3 mr-4 flex h-full min-w-0 flex-1 items-center overflow-hidden rounded-t-[5px] pr-3 text-start text-accent-foreground transition-all duration-300 outline-none',
                      active && 'text-primary dark:text-accent-foreground'
                    )}
                    onClick={() => !active && navigateTo(tab.key)}
                  >
                    {showIcon && TabIcon && (
                      <TabIcon
                        className='me-2 size-4 shrink-0'
                        aria-hidden='true'
                      />
                    )}
                    <span className='flex-1 truncate'>{title}</span>
                  </button>
                  {showTabActions && (
                    <span className='absolute top-1/2 right-1.5 z-[3] -translate-y-1/2'>
                      {!tab.affix && (
                        <button
                          type='button'
                          aria-label={t('common.tabbar.closeTab', { title })}
                          className='flex size-4 cursor-pointer items-center justify-center rounded-full text-accent-foreground/80 transition-colors hover:bg-accent hover:text-accent-foreground'
                          onClick={(event) => {
                            event.stopPropagation()
                            handleClose(tab.key)
                          }}
                        >
                          <X className='size-3' />
                        </button>
                      )}
                      {tab.affix && (
                        <button
                          type='button'
                          aria-label={t('common.tabbar.unpinTab', { title })}
                          className='flex size-4 cursor-pointer items-center justify-center rounded-full text-accent-foreground/80 transition-colors hover:bg-accent hover:text-accent-foreground'
                          onClick={(event) => {
                            event.stopPropagation()
                            togglePin(tab.key)
                          }}
                        >
                          <Pin className='size-3.5' />
                        </button>
                      )}
                    </span>
                  )}
                </>
              )}
            </div>
          )
        })}
      </div>

      {overflowing && (
        <button
          type='button'
          aria-label={t('common.tabbar.scrollRight')}
          aria-disabled={atEnd}
          onClick={() => scrollTabs('end')}
          className={cn(
            'flex h-full shrink-0 items-center border-s border-border px-2',
            atEnd
              ? 'pointer-events-none opacity-30'
              : 'cursor-pointer text-muted-foreground hover:bg-muted'
          )}
        >
          <ChevronsRight className='size-4' aria-hidden='true' />
        </button>
      )}

      <div className='flex h-full shrink-0 items-center'>
        {showMore && (
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger
              render={
                <button
                  type='button'
                  className={TOOL_BUTTON_CLASS}
                  aria-label={t('common.tabbar.more')}
                />
              }
            >
              <LayoutGrid className='size-4' />
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-48'>
              {buildActions(activeTab).map((action) => (
                <Fragment key={action.key}>
                  <DropdownMenuItem
                    disabled={action.disabled}
                    onClick={action.onSelect}
                  >
                    <action.icon className='size-4' />
                    {action.label}
                  </DropdownMenuItem>
                  {action.separatorAfter && <DropdownMenuSeparator />}
                </Fragment>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        {showRefresh && (
          <button
            type='button'
            className={TOOL_BUTTON_CLASS}
            aria-label={t('common.tabbar.reload')}
            onClick={handleRefresh}
          >
            <RotateCw className='size-4' />
          </button>
        )}
        {showMaximize && (
          <button
            type='button'
            className={TOOL_BUTTON_CLASS}
            aria-label={
              contentMaximized
                ? t('common.tabbar.restoreMaximize')
                : t('common.tabbar.maximize')
            }
            onClick={() => setContentMaximized(!contentMaximized)}
          >
            {contentMaximized ? (
              <Minimize2 className='size-4' />
            ) : (
              <Fullscreen className='size-4' />
            )}
          </button>
        )}
      </div>

      {contextMenu && contextTab && (
        <div
          className='fixed inset-0 z-50'
          onClick={() => setContextMenu(null)}
          onContextMenu={(event) => {
            event.preventDefault()
            setContextMenu(null)
          }}
        >
          <div
            role='menu'
            aria-label={t('common.tabbar.more')}
            style={{ left: contextMenu.x, top: contextMenu.y }}
            className='absolute min-w-44 rounded-md border bg-popover p-1 text-popover-foreground shadow-md'
            onClick={(event) => event.stopPropagation()}
          >
            {buildActions(contextTab).map((action) => (
              <Fragment key={action.key}>
                <button
                  type='button'
                  role='menuitem'
                  disabled={action.disabled}
                  className='flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-start text-sm outline-hidden hover:bg-accent focus:bg-accent disabled:pointer-events-none disabled:opacity-50'
                  onClick={() => {
                    setContextMenu(null)
                    action.onSelect()
                  }}
                >
                  <action.icon className='size-4' />
                  {action.label}
                </button>
                {action.separatorAfter && (
                  <div className='-mx-1 my-1 h-px bg-border' />
                )}
              </Fragment>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
