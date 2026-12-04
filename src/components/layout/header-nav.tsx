import { Link, useLocation, useRouter } from '@tanstack/react-router'
import { ChevronDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useHeaderPreferenceStore } from '@/stores/header-preference-store'
import { isGroupActive, isItemActive } from '@/lib/nav-active'
import { opensInNewWindow } from '@/lib/nav-link'
import { cn } from '@/lib/utils'
import { useLayout } from '@/context/layout-provider'
import { useMixedNav } from '@/hooks/use-mixed-nav'
import { useNavGroups } from '@/hooks/use-nav-groups'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

/**
 * Horizontal header menu used by vben's `header-nav` / `mixed-nav` presets.
 *
 * - `header`: the sidebar navigation groups are rendered as dropdown roots;
 *   nested items open a submenu, matching `@vben-core/menu-ui` in
 *   `mode="horizontal"`.
 * - `mixed`: only the root menus are shown and clicking one switches the
 *   sidebar menu, mirroring vben's `mixed-nav` preset.
 */
export function HeaderNav({
  variant = 'header',
  className,
}: React.HTMLAttributes<HTMLElement> & {
  variant?: 'header' | 'mixed'
}) {
  const { pathname } = useLocation()
  const { history } = useRouter()
  const { t } = useTranslation()
  const mixedNav = useMixedNav()
  const navGroups = useNavGroups()
  // vben aligns the horizontal header menu via `header.menuAlign`.
  const menuAlign = useHeaderPreferenceStore((state) => state.menuAlign)
  // vben's `sidebar.autoActivateChild` opens a root menu's default child route
  // as soon as the root is selected in the mixed menu.
  const { autoActivateChild } = useLayout()
  const isMixed = variant === 'mixed'

  const handleSelectGroup = (groupTitle: string) => {
    mixedNav.selectGroup(groupTitle)
    if (!autoActivateChild) return

    const target = mixedNav.resolveGroupTarget(groupTitle)
    if (target) history.push(target)
  }

  return (
    <div className={cn('flex min-w-0 flex-1 items-center gap-2', className)}>
      <nav
        aria-label={t('common.actions.openNavigation')}
        data-menu-align={menuAlign}
        className={cn(
          'flex min-w-0 flex-1 items-center gap-1 overflow-x-auto',
          menuAlign === 'center' && 'justify-center',
          menuAlign === 'end' && 'justify-end'
        )}
      >
        {isMixed
          ? mixedNav.groups.map((group) => {
              const active = group.title === mixedNav.activeGroup?.title
              return (
                <Button
                  key={group.title}
                  variant='ghost'
                  size='sm'
                  data-active={active ? 'true' : undefined}
                  aria-pressed={active}
                  onClick={() => handleSelectGroup(group.title)}
                  className={cn(
                    'h-8 shrink-0 px-2 font-normal text-muted-foreground',
                    active && 'bg-accent text-accent-foreground'
                  )}
                >
                  {t(group.title)}
                </Button>
              )
            })
          : navGroups.map((group) => {
              const active = isGroupActive(pathname, group)
              return (
                <DropdownMenu key={group.title} modal={false}>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        variant='ghost'
                        size='sm'
                        data-active={active ? 'true' : undefined}
                        className={cn(
                          'h-8 gap-1 px-2 font-normal text-muted-foreground',
                          active && 'bg-accent text-accent-foreground'
                        )}
                      />
                    }
                  >
                    {t(group.title)}
                    <ChevronDown className='size-3.5 opacity-60' />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    side='bottom'
                    align='start'
                    className='min-w-48'
                  >
                    <DropdownMenuLabel>{t(group.title)}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {group.items.map((item) =>
                      item.items ? (
                        <DropdownMenuSub
                          key={`${item.title}-${item.url ?? ''}`}
                        >
                          <DropdownMenuSubTrigger>
                            {item.icon && <item.icon className='size-4' />}
                            <span>{t(item.title)}</span>
                          </DropdownMenuSubTrigger>
                          <DropdownMenuSubContent>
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
                                    />
                                  ) : (
                                    <Link to={sub.url} />
                                  )
                                }
                                className={cn(
                                  isItemActive(pathname, sub) && 'bg-secondary'
                                )}
                              >
                                {sub.icon && <sub.icon className='size-4' />}
                                <span>{t(sub.title)}</span>
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuSubContent>
                        </DropdownMenuSub>
                      ) : (
                        <DropdownMenuItem
                          key={`${item.title}-${item.url ?? ''}`}
                          render={
                            opensInNewWindow(item) ? (
                              <a
                                href={String(item.url)}
                                target='_blank'
                                rel='noopener noreferrer'
                                data-external='true'
                              />
                            ) : (
                              <Link to={item.url} />
                            )
                          }
                          className={cn(
                            isItemActive(pathname, item) && 'bg-secondary'
                          )}
                        >
                          {item.icon && <item.icon className='size-4' />}
                          <span>{t(item.title)}</span>
                        </DropdownMenuItem>
                      )
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )
            })}
      </nav>
    </div>
  )
}
