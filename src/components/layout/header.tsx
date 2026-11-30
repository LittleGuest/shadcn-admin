import { useEffect, useRef, useState } from 'react'
import { useHeaderPreferenceStore } from '@/stores/header-preference-store'
import { useThemePreferenceStore } from '@/stores/theme-preference-store'
import { LAYOUT_HEADER_HEIGHT } from '@/lib/layout-metrics'
import { cn } from '@/lib/utils'
import { useEffectiveLayoutType, useNavigationSplit } from '@/context/layout-provider'
import { useIsMobile } from '@/hooks/use-mobile'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { sidebarData } from './data/sidebar-data'
import { HeaderNav } from './header-nav'

/**
 * Matches `--layout-header-height` (vben's default `header.height`). It drives
 * the `auto`-mode reveal threshold as well as the tabbar offset.
 */
const HEADER_HEIGHT = LAYOUT_HEADER_HEIGHT
/** Distance from the viewport top that reveals an `auto` header. */
const HEADER_TRIGGER_DISTANCE = 100

/**
 * Brand block of vben's header logo slot. Its width equals the expanded
 * sidebar width so the header content lines up with the sidebar edge. Used by
 * `header-sidebar-nav` and `mixed-nav`, where vben renders the logo in a
 * full-width header above the sidebar (`showHeaderLogo` in `vben-layout.vue`).
 *
 * `compact` mirrors the mobile variant: vben renders the header logo with a
 * 40px cell (`logoStyle` min-width when `isMobile`) and collapses it to the
 * icon, because the sidebar becomes a drawer.
 */
function HeaderBrand({ compact = false }: { compact?: boolean }) {
  const brand = sidebarData.teams[0]
  const BrandLogo = brand?.logo

  return (
    <a
      href='/'
      data-slot='header-brand'
      data-compact={compact ? 'true' : undefined}
      className={cn(
        'flex h-full shrink-0 items-center',
        compact ? 'w-10 justify-center' : 'w-(--sidebar-width) gap-2 px-3 text-lg'
      )}
    >
      {BrandLogo && (
        <BrandLogo
          className={cn('shrink-0', compact ? 'size-6' : 'size-8')}
          aria-hidden='true'
        />
      )}
      {!compact && (
        <span className='truncate font-semibold text-nowrap text-foreground'>
          {brand?.name ?? 'Shadcn-Admin'}
        </span>
      )}
    </a>
  )
}

type HeaderProps = React.HTMLAttributes<HTMLElement> & {
  ref?: React.Ref<HTMLElement>
}

export function Header({ className, children, ...props }: HeaderProps) {
  const enabled = useHeaderPreferenceStore((state) => state.enabled)
  const mode = useHeaderPreferenceStore((state) => state.mode)
  const hidden = useHeaderPreferenceStore((state) => state.hidden)
  const setHidden = useHeaderPreferenceStore((state) => state.setHidden)
  const semiDarkHeader = useThemePreferenceStore(
    (state) => state.semiDarkHeader
  )
  // vben's `header-nav`, `mixed-nav` and `header-mixed-nav` presets render the
  // menu horizontally in the header; the mixed presets only show the root
  // menus. All fall back to `sidebar-nav` on mobile.
  const layoutType = useEffectiveLayoutType()
  const isMobile = useIsMobile()
  const isHeaderNav = layoutType === 'header-nav'
  const isMixedNav = layoutType === 'mixed-nav'
  const isHeaderMixedNav = layoutType === 'header-mixed-nav'
  // vben only splits the mixed menu when `navigation.split` is enabled; with it
  // disabled the header renders the full dropdown menus and the sidebar keeps
  // the complete navigation tree.
  const navigationSplit = useNavigationSplit()
  const showHeaderNav = isHeaderNav || isMixedNav || isHeaderMixedNav
  // vben's `header-sidebar-nav` spans a fixed header over the sidebar and
  // moves the logo into the header. `mixed-nav` does the same: the header is
  // full width with the brand cell above the sidebar, and the sidebar starts
  // below it (`headerFixed` + `sidebarMarginTop` in `vben-layout.vue`).
  const isHeaderSidebarNav = layoutType === 'header-sidebar-nav'
  const fullWidthHeader = isHeaderSidebarNav || isMixedNav
  // vben keeps the logo in the sidebar for `sidebar-mixed-nav` and hides the
  // header toggle there (`showHeaderToggleButton` excludes it); the rail and
  // the panel own the collapse buttons for that preset.
  const isSidebarMixedNav = layoutType === 'sidebar-mixed-nav'
  // `header-nav` has no sidebar but vben still renders the logo in a header
  // cell that reserves the sidebar width (`logoStyle` min-width), so the
  // horizontal menu starts at the same x as an expanded sidebar edge.
  const showHeaderBrand = isHeaderNav || fullWidthHeader
  const [offset, setOffset] = useState(0)
  const lastScrollTop = useRef(0)
  const pointerY = useRef<number | null>(null)

  const sticky = enabled && mode !== 'static'
  const stickyPosition = sticky && !fullWidthHeader
  // vben never hides the `mixed-nav` header while scrolling
  // (`handleLayoutScroll` returns early for the mixed preset).
  const hiddenWithScroll =
    hidden && (mode === 'auto' || mode === 'auto-scroll') && !isMixedNav

  useEffect(() => {
    if (!enabled) return

    setHidden(false)
    lastScrollTop.current =
      document.body.scrollTop || document.documentElement.scrollTop

    const revealOnPointer = (event: MouseEvent) => {
      pointerY.current = event.clientY
      if (mode !== 'auto') return

      const scrollTop =
        document.body.scrollTop || document.documentElement.scrollTop
      // Keep the header visible while the pointer is near the top edge.
      if (scrollTop < HEADER_HEIGHT) {
        setHidden(false)
        return
      }
      const inTriggerZone = event.clientY <= HEADER_TRIGGER_DISTANCE
      const inHeaderZone =
        !useHeaderPreferenceStore.getState().hidden &&
        event.clientY <= HEADER_HEIGHT
      setHidden(!(inTriggerZone || inHeaderZone))
    }

    const onScroll = () => {
      const scrollTop =
        document.body.scrollTop || document.documentElement.scrollTop
      setOffset(scrollTop)

      if (mode === 'auto') {
        if (scrollTop < HEADER_HEIGHT) setHidden(false)
        else if (pointerY.current !== null) {
          const inTriggerZone = pointerY.current <= HEADER_TRIGGER_DISTANCE
          const inHeaderZone =
            !useHeaderPreferenceStore.getState().hidden &&
            pointerY.current <= HEADER_HEIGHT
          setHidden(!(inTriggerZone || inHeaderZone))
        }
      } else if (mode === 'auto-scroll') {
        // Hide while scrolling down, reveal at the top or while scrolling up.
        if (scrollTop <= 0) setHidden(false)
        else if (scrollTop > lastScrollTop.current) setHidden(true)
        else if (scrollTop < lastScrollTop.current) setHidden(false)
      }

      lastScrollTop.current = scrollTop
    }

    document.addEventListener('scroll', onScroll, { passive: true })
    if (mode === 'auto') {
      document.addEventListener('mousemove', revealOnPointer, { passive: true })
    }

    return () => {
      document.removeEventListener('scroll', onScroll)
      document.removeEventListener('mousemove', revealOnPointer)
    }
  }, [enabled, mode, setHidden])

  if (!enabled) return null
  // `full-content` hides the whole header region in vben.
  if (layoutType === 'full-content') return null

  return (
    <header
      data-slot='layout-header'
      data-header-mode={mode}
      className={cn(
        // vben's header always paints a bottom border and its own background,
        // which also separates it from the tabbar right below. `shrink-0`
        // mirrors vben's `flex-[0_0_auto]` so a `fixed` page cannot squeeze it.
        'z-50 h-(--layout-header-height) shrink-0 border-b border-border bg-background',
        fullWidthHeader && 'fixed inset-x-0 top-0',
        semiDarkHeader && 'dark bg-background',
        stickyPosition && 'sticky top-0 transition-transform duration-150',
        hiddenWithScroll && '-translate-y-full',
        sticky && offset > 10 ? 'shadow' : 'shadow-none',
        className
      )}
      {...props}
    >
      <div
        className={cn(
          // vben's header only pads the leading edge (`pl-2`) and lets every
          // widget keep its own trailing margin.
          'relative flex h-full items-center gap-2 px-2',
          offset > 10 &&
            sticky &&
            'after:absolute after:inset-0 after:-z-10 after:bg-background/20 after:backdrop-blur-lg'
        )}
      >
        {showHeaderBrand && <HeaderBrand />}
        {showHeaderNav ? (
          <>
            {/* vben keeps the sidebar toggle in the header for the
                `header-mixed-nav` preset. */}
            {isHeaderMixedNav && (
              <SidebarTrigger variant='outline' className='max-md:scale-125' />
            )}
            <HeaderNav
              variant={
                isHeaderMixedNav || (isMixedNav && navigationSplit)
                  ? 'mixed'
                  : 'header'
              }
            />
          </>
        ) : (
          !fullWidthHeader && (
            <>
              {/* vben shows the collapsed logo in the header on mobile, where
                  the sidebar becomes a drawer (`showHeaderLogo` = isMobile). */}
              {isMobile && <HeaderBrand compact />}
              {!isSidebarMixedNav && (
                <SidebarTrigger variant='outline' className='max-md:scale-125' />
              )}
            </>
          )
        )}
        {children}
      </div>
    </header>
  )
}
