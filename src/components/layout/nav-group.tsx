import { useEffect, useState } from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { opensInNewWindow } from '@/lib/nav-link'
import { cn } from '@/lib/utils'
import { useLayout } from '@/context/layout-provider'
import { useNavMenu } from '@/context/nav-menu-provider'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '@/components/ui/sidebar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import {
  type NavCollapsible,
  type NavItem,
  type NavLink,
  type NavGroup as NavGroupProps,
} from './types'

const BADGE_VARIANTS: Record<NonNullable<NavItem['badgeVariants']>, string> = {
  default: 'bg-gray-500',
  destructive: 'bg-destructive',
  primary: 'bg-primary',
  success: 'bg-green-500',
  warning: 'bg-yellow-500',
}

export function NavGroup({
  title,
  items,
  hideLabel = false,
}: NavGroupProps & { hideLabel?: boolean }) {
  const { state, isMobile } = useSidebar()
  const { accordion, navigationStyle, sidebarCollapsedShowTitle } = useLayout()
  const { t } = useTranslation()
  const href = useLocation({ select: (location) => location.href })

  const showCollapsedTitle =
    state === 'collapsed' && !isMobile && sidebarCollapsedShowTitle

  const navMenu = useNavMenu()
  const activeItemTitle = items.find(
    (item) => !!item.items && checkIsActive(href, item, true)
  )?.title
  const [localOpenKeys, setLocalOpenKeys] = useState<string[]>(() =>
    activeItemTitle ? [activeItemTitle] : []
  )
  const openKeys = navMenu ? navMenu.openKeys : localOpenKeys
  const setOpenKeys = navMenu ? navMenu.setOpenKeys : setLocalOpenKeys

  useEffect(() => {
    if (!activeItemTitle) return
    setOpenKeys((previous) => {
      if (previous.includes(activeItemTitle)) return previous
      return accordion ? [activeItemTitle] : [...previous, activeItemTitle]
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleOpenChange = (itemTitle: string, open: boolean) => {
    setOpenKeys((previous) => {
      if (!open) return previous.filter((key) => key !== itemTitle)
      if (!accordion)
        return previous.includes(itemTitle)
          ? previous
          : [...previous, itemTitle]
      return [itemTitle]
    })
  }

  return (
    <SidebarGroup data-navigation-style={navigationStyle}>
      {!hideLabel && title && <SidebarGroupLabel>{t(title)}</SidebarGroupLabel>}
      <SidebarMenu>
        {items.map((item) => {
          const key = `${item.title}-${item.url}`

          if (!item.items)
            return (
              <SidebarMenuLink
                key={key}
                item={item}
                href={href}
                showCollapsedTitle={showCollapsedTitle}
              />
            )

          if (state === 'collapsed' && !isMobile)
            return (
              <SidebarMenuCollapsedDropdown
                key={key}
                item={item}
                href={href}
                showCollapsedTitle={showCollapsedTitle}
              />
            )

          return (
            <SidebarMenuCollapsible
              key={key}
              item={item}
              href={href}
              open={openKeys.includes(item.title)}
              onOpenChange={(open) => handleOpenChange(item.title, open)}
            />
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}

function NavBadge({
  item,
  className,
}: {
  item: Pick<NavItem, 'badge' | 'badgeType' | 'badgeVariants'>
  className?: string
}) {
  const variantClass = BADGE_VARIANTS[item.badgeVariants ?? 'default']

  if (item.badgeType === 'dot') {
    return (
      <span
        data-badge-type='dot'
        className={cn('relative flex size-1.5 shrink-0', className)}
      >
        <span
          className={cn(
            'absolute inline-flex size-full animate-ping rounded-full opacity-75',
            variantClass
          )}
        />
        <span
          className={cn(
            'relative inline-flex size-1.5 rounded-full',
            variantClass
          )}
        />
      </span>
    )
  }

  if (!item.badge) return null

  return (
    <span
      data-badge-type='text'
      data-badge-variant={item.badgeVariants ?? 'default'}
      className={cn(
        'flex shrink-0 items-center justify-center rounded-xl px-1.5 py-0.5 text-[10px] leading-none text-primary-foreground',
        variantClass,
        className
      )}
    >
      {item.badge}
    </span>
  )
}

function hasNavBadge(item: NavItem) {
  return item.badgeType === 'dot' || !!item.badge
}

function NavIcon({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = active && item.activeIcon ? item.activeIcon : item.icon
  return Icon ? <Icon aria-hidden='true' /> : null
}

function navItemAnchor(item: NavLink, onNavigate: () => void) {
  if (opensInNewWindow(item)) {
    return (
      <a
        href={String(item.url)}
        target='_blank'
        rel='noopener noreferrer'
        data-external='true'
        onClick={onNavigate}
      />
    )
  }
  return <Link to={item.url} onClick={onNavigate} />
}

function SidebarMenuLink({
  item,
  href,
  showCollapsedTitle,
}: {
  item: NavLink
  href: string
  showCollapsedTitle?: boolean
}) {
  const { setOpenMobile } = useSidebar()
  const { t } = useTranslation()
  const active = checkIsActive(href, item)
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={active}
        tooltip={t(item.title)}
        data-collapse-show-title={showCollapsedTitle ? 'true' : undefined}
        render={navItemAnchor(item, () => setOpenMobile(false))}
      >
        <NavIcon item={item} active={active} />
        <span>{t(item.title)}</span>
        <NavBadge item={item} className='ms-auto' />
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

function SidebarMenuCollapsible({
  item,
  href,
  open,
  onOpenChange,
}: {
  item: NavCollapsible
  href: string
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { setOpenMobile } = useSidebar()
  const { t } = useTranslation()
  const badged = hasNavBadge(item)
  const active = checkIsActive(href, item, true)
  return (
    <Collapsible
      className='group/collapsible'
      open={open}
      onOpenChange={onOpenChange}
      render={<SidebarMenuItem />}
    >
      <CollapsibleTrigger
        render={<SidebarMenuButton tooltip={t(item.title)} />}
      >
        <NavIcon item={item} active={active} />
        <span>{t(item.title)}</span>
        <NavBadge item={item} className='ms-auto' />
        <ChevronRight
          className={cn(
            'transition-transform duration-200 group-data-open/collapsible:rotate-90 rtl:rotate-180',
            badged ? 'ms-1' : 'ms-auto'
          )}
        />
      </CollapsibleTrigger>
      <CollapsibleContent className='CollapsibleContent'>
        <SidebarMenuSub>
          {item.items.map((subItem) => (
            <SidebarMenuSubItem key={subItem.title}>
              <SidebarMenuSubButton
                isActive={checkIsActive(href, subItem)}
                render={navItemAnchor(subItem, () => setOpenMobile(false))}
              >
                <NavIcon item={subItem} active={checkIsActive(href, subItem)} />
                <span>{t(subItem.title)}</span>
                <NavBadge item={subItem} className='ms-auto' />
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      </CollapsibleContent>
    </Collapsible>
  )
}

function SidebarMenuCollapsedDropdown({
  item,
  href,
  showCollapsedTitle,
}: {
  item: NavCollapsible
  href: string
  showCollapsedTitle?: boolean
}) {
  const { t } = useTranslation()
  return (
    <SidebarMenuItem>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <SidebarMenuButton
              tooltip={t(item.title)}
              isActive={checkIsActive(href, item)}
              data-collapse-show-title={showCollapsedTitle ? 'true' : undefined}
            />
          }
        >
          <NavIcon item={item} active={checkIsActive(href, item, true)} />
          <span>{t(item.title)}</span>
          <NavBadge item={item} className='ms-auto' />
          <ChevronRight
            className={cn(
              'transition-transform duration-200 group-data-open/collapsible:rotate-90',
              hasNavBadge(item) ? 'ms-1' : 'ms-auto',
              showCollapsedTitle && 'hidden'
            )}
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent side='right' align='start' sideOffset={4}>
          <DropdownMenuLabel>
            {t(item.title)} {item.badge ? `(${item.badge})` : ''}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {item.items.map((sub) => (
            <DropdownMenuItem
              key={`${sub.title}-${sub.url}`}
              render={
                opensInNewWindow(sub) ? (
                  <a
                    href={String(sub.url)}
                    target='_blank'
                    rel='noopener noreferrer'
                    data-external='true'
                    className={`${checkIsActive(href, sub) ? 'bg-secondary' : ''}`}
                  />
                ) : (
                  <Link
                    to={sub.url}
                    className={`${checkIsActive(href, sub) ? 'bg-secondary' : ''}`}
                  />
                )
              }
            >
              {sub.icon && (
                <NavIcon item={sub} active={checkIsActive(href, sub)} />
              )}
              <span className='max-w-52 text-wrap'>{t(sub.title)}</span>
              <NavBadge item={sub} className='ms-auto' />
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  )
}

function checkIsActive(href: string, item: NavItem, mainNav = false) {
  if (opensInNewWindow(item)) return false

  return (
    href === item.url ||
    href.split('?')[0] === item.url ||
    !!item?.items?.filter((i) => i.url === href).length ||
    (mainNav &&
      href.split('/')[1] !== '' &&
      href.split('/')[1] === item?.url?.split('/')[1])
  )
}
