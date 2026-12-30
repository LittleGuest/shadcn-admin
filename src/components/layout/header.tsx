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

const HEADER_HEIGHT = LAYOUT_HEADER_HEIGHT
const HEADER_TRIGGER_DISTANCE = 100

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
  /** 当前路由声明了 meta.hideSidebar，隐藏折叠侧边栏的按钮 */
  hideSidebar?: boolean
}

export function Header({
  className,
  children,
  hideSidebar = false,
  ...props
}: HeaderProps) {
  const enabled = useHeaderPreferenceStore((state) => state.enabled)
  const mode = useHeaderPreferenceStore((state) => state.mode)
  const hidden = useHeaderPreferenceStore((state) => state.hidden)
  const setHidden = useHeaderPreferenceStore((state) => state.setHidden)
  const semiDarkHeader = useThemePreferenceStore(
    (state) => state.semiDarkHeader
  )
  const layoutType = useEffectiveLayoutType()
  const isMobile = useIsMobile()
  const isHeaderNav = layoutType === 'header-nav'
  const isMixedNav = layoutType === 'mixed-nav'
  const isHeaderMixedNav = layoutType === 'header-mixed-nav'
  const navigationSplit = useNavigationSplit()
  const showHeaderNav = isHeaderNav || isMixedNav || isHeaderMixedNav
  const isHeaderSidebarNav = layoutType === 'header-sidebar-nav'
  const fullWidthHeader = isHeaderSidebarNav || isMixedNav
  const isSidebarMixedNav = layoutType === 'sidebar-mixed-nav'
  const showHeaderBrand = isHeaderNav || fullWidthHeader
  const [offset, setOffset] = useState(0)
  const lastScrollTop = useRef(0)
  const pointerY = useRef<number | null>(null)

  const sticky = enabled && mode !== 'static'
  const stickyPosition = sticky && !fullWidthHeader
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
  if (layoutType === 'full-content') return null

  return (
    <header
      data-slot='layout-header'
      data-header-mode={mode}
      className={cn(
        'z-[var(--app-header-z-index,50)] h-(--layout-header-height) shrink-0 border-b border-border bg-background',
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
          'relative flex h-full items-center gap-2 px-2',
          offset > 10 &&
            sticky &&
            'after:absolute after:inset-0 after:-z-10 after:bg-background/20 after:backdrop-blur-lg'
        )}
      >
        {showHeaderBrand && <HeaderBrand />}
        {showHeaderNav ? (
          <>
            {isHeaderMixedNav && !hideSidebar && (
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
              {isMobile && <HeaderBrand compact />}
              {!isSidebarMixedNav && !hideSidebar && (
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
