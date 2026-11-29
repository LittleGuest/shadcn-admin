import { useEffect, useRef, useState } from 'react'
import { useHeaderPreferenceStore } from '@/stores/header-preference-store'
import { useThemePreferenceStore } from '@/stores/theme-preference-store'
import { LAYOUT_HEADER_HEIGHT } from '@/lib/layout-metrics'
import { cn } from '@/lib/utils'
import {
  useEffectiveLayoutType,
  useNavigationSplit,
} from '@/context/layout-provider'
import { Separator } from '@/components/ui/separator'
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
 * Brand block of the `header-sidebar-nav` preset. Its width equals the
 * expanded sidebar width so the header content lines up with the sidebar edge,
 * mirroring vben's header logo slot.
 */
function HeaderBrand() {
  const brand = sidebarData.teams[0]
  const BrandLogo = brand?.logo

  return (
    <a
      href='/'
      data-slot='header-brand'
      className='flex w-(--sidebar-width) shrink-0 items-center gap-2 px-1'
    >
      {BrandLogo && (
        <BrandLogo className='size-5 shrink-0' aria-hidden='true' />
      )}
      <span className='truncate text-sm font-bold tracking-tight'>
        {brand?.name ?? 'Shadcn-Admin'}
      </span>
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
  const isHeaderNav = layoutType === 'header-nav'
  const isMixedNav = layoutType === 'mixed-nav'
  const isHeaderMixedNav = layoutType === 'header-mixed-nav'
  // vben only splits the mixed menu when `navigation.split` is enabled; with it
  // disabled the header renders the full dropdown menus and the sidebar keeps
  // the complete navigation tree.
  const navigationSplit = useNavigationSplit()
  const showHeaderNav = isHeaderNav || isMixedNav || isHeaderMixedNav
  // `header-mixed-nav` keeps the logo in the sidebar and only spans the content
  // area, so the header has no brand block.
  const showHeaderBrand = !isHeaderMixedNav
  // vben's `header-sidebar-nav` spans a fixed header over the sidebar and
  // moves the logo into the header.
  const isHeaderSidebarNav = layoutType === 'header-sidebar-nav'
  const [offset, setOffset] = useState(0)
  const lastScrollTop = useRef(0)
  const pointerY = useRef<number | null>(null)

  const sticky = enabled && mode !== 'static'
  const stickyPosition = sticky && !isHeaderSidebarNav
  const hiddenWithScroll = hidden && (mode === 'auto' || mode === 'auto-scroll')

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
        isHeaderSidebarNav && 'fixed inset-x-0 top-0',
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
        {isHeaderSidebarNav ? (
          <>
            <HeaderBrand />
            <Separator orientation='vertical' className='h-6' />
          </>
        ) : showHeaderNav ? (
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
              showBrand={showHeaderBrand}
            />
          </>
        ) : (
          <>
            <SidebarTrigger variant='outline' className='max-md:scale-125' />
            <Separator orientation='vertical' className='h-6' />
          </>
        )}
        {children}
      </div>
    </header>
  )
}
