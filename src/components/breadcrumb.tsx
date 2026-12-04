import { Link, useLocation } from '@tanstack/react-router'
import { ChevronRight, Home } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useBreadcrumbStore } from '@/stores/breadcrumb-store'
import { cn } from '@/lib/utils'
import { useLayoutType } from '@/context/layout-provider'
import { useIsMobile } from '@/hooks/use-mobile'
import { useNavGroups } from '@/hooks/use-nav-groups'
import { sidebarData } from '@/components/layout/data/sidebar-data'
import { type NavGroup, type NavItem } from '@/components/layout/types'

type BreadcrumbNode = {
  title: string
  url?: NavItem['url']
  icon?: NavItem['icon']
  /** vben's `meta.hideInBreadcrumb`: drop the level from the trail. */
  hideInBreadcrumb?: boolean
  /** vben's `meta.hideChildrenInMenu`: the parent level is dropped too. */
  hideChildrenInMenu?: boolean
}

function normalizePath(path: string) {
  return path.length > 1 ? path.replace(/\/+$/, '') : path
}

function firstNavigableUrl(items: NavItem[]): NavItem['url'] {
  for (const item of items) {
    if (item.url) return item.url
    if (item.items?.length) {
      const url = firstNavigableUrl(item.items as NavItem[])
      if (url) return url
    }
  }
  return undefined
}

function collectTrails(
  items: NavItem[],
  parentTrail: BreadcrumbNode[] = []
): BreadcrumbNode[][] {
  const trails: BreadcrumbNode[][] = []

  for (const item of items) {
    if (item.items?.length) {
      const node: BreadcrumbNode = {
        title: item.title,
        url: item.url ?? firstNavigableUrl(item.items as NavItem[]),
        icon: item.icon,
        hideInBreadcrumb: item.hideInBreadcrumb,
        hideChildrenInMenu: item.hideChildrenInMenu,
      }
      trails.push(
        ...collectTrails(item.items as NavItem[], [...parentTrail, node])
      )
    } else if (item.url) {
      trails.push([
        ...parentTrail,
        {
          title: item.title,
          url: item.url,
          icon: item.icon,
          hideInBreadcrumb: item.hideInBreadcrumb,
          hideChildrenInMenu: item.hideChildrenInMenu,
        },
      ])
    }
  }

  return trails
}

/**
 * Resolve the breadcrumb trail for a pathname from the sidebar navigation tree.
 * Falls back to the deepest matching prefix (e.g. `/users/42` -> `/users`).
 */
function findBreadcrumbTrail(
  pathname: string,
  groups: NavGroup[] = sidebarData.navGroups
): BreadcrumbNode[] {
  const current = normalizePath(pathname)
  const trails = groups.flatMap((group) => collectTrails(group.items))

  const exact = trails.find(
    (trail) => normalizePath(trail[trail.length - 1]?.url ?? '') === current
  )
  if (exact) return exact

  const prefixMatches = trails.filter((trail) => {
    const url = trail[trail.length - 1]?.url
    return url ? current.startsWith(`${normalizePath(url)}/`) : false
  })

  return (
    prefixMatches.sort(
      (a, b) =>
        (b[b.length - 1]?.url?.length ?? 0) -
        (a[a.length - 1]?.url?.length ?? 0)
    )[0] ?? []
  )
}

export function Breadcrumb() {
  const { pathname } = useLocation()
  const { t } = useTranslation()
  const groups = useNavGroups()
  const { enabled, showIcon, showHome, hideOnlyOne, styleType } =
    useBreadcrumbStore()
  // vben hides the breadcrumb on desktop when the header renders the menu,
  // vben renders the breadcrumb slot only when the header does not hold the
  // horizontal menu (`v-if="!showHeaderNav"` in `basic/layout.vue`), i.e. not
  // for `header-nav`, `mixed-nav` and `header-mixed-nav`; mobile falls back to
  // the sidebar layout and keeps the breadcrumb.
  const layoutType = useLayoutType()
  const isMobile = useIsMobile()

  const headerShowsMenu =
    layoutType === 'header-nav' ||
    layoutType === 'mixed-nav' ||
    layoutType === 'header-mixed-nav'

  if (headerShowsMenu && !isMobile) return null
  if (!enabled) return null

  // vben skips records marked `hideInBreadcrumb`, and a parent with
  // `hideChildrenInMenu` is skipped as well while its children stay matched.
  const trail = findBreadcrumbTrail(pathname, groups).filter(
    (node) => !node.hideInBreadcrumb && !node.hideChildrenInMenu
  )
  if (trail.length === 0) return null

  const nodes: BreadcrumbNode[] = showHome
    ? [{ title: 'common.breadcrumb.home', url: '/', icon: Home }, ...trail]
    : trail

  if (hideOnlyOne && nodes.length === 1) return null

  const isBackground = styleType === 'background'

  return (
    <nav
      aria-label={t('common.breadcrumb.ariaLabel')}
      className='hidden lg:block'
    >
      <ol className='flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground sm:gap-2.5'>
        {nodes.map((item, index) => {
          const isLast = index === nodes.length - 1
          const Icon = item.icon
          const content = (
            <>
              {showIcon && Icon && <Icon className='size-4 shrink-0' />}
              <span
                aria-current={isLast ? 'page' : undefined}
                className={cn(isLast && 'font-normal text-foreground')}
              >
                {t(item.title)}
              </span>
            </>
          )

          return (
            <li
              key={`${item.title}-${index}`}
              className={cn(
                'inline-flex items-center gap-1.5',
                isBackground && 'gap-1 text-[13px]'
              )}
            >
              <span
                className={cn(
                  'inline-flex items-center gap-1.5',
                  isBackground && 'h-7 rounded-sm bg-accent px-2'
                )}
              >
                {isLast || !item.url ? (
                  content
                ) : (
                  <Link
                    to={item.url}
                    className='inline-flex items-center gap-1.5 transition-colors hover:text-foreground'
                  >
                    {content}
                  </Link>
                )}
              </span>
              {!isLast && <ChevronRight className='size-3.5' />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
