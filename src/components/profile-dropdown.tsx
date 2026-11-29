import { Link } from '@tanstack/react-router'
import { CircleHelp, LogOut, Settings, User } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  resolveWidgetPosition,
  useWidgetPreferenceStore,
} from '@/stores/widget-preference-store'
import useDialogState from '@/hooks/use-dialog-state'
import { useWidgetPositionContext } from '@/hooks/use-widget-position'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { sidebarData } from '@/components/layout/data/sidebar-data'
import { WidgetRenderer } from '@/components/layout/widget-renderer'
import { SignOutDialog } from '@/components/sign-out-dialog'

/**
 * Header user dropdown, mirroring vben's `UserDropdown`:
 * avatar + user info, quick links, then any widget configured with the
 * `user-dropdown` position, and finally the sign out action.
 */
export function ProfileDropdown() {
  const [open, setOpen] = useDialogState()
  const { t } = useTranslation()
  const order = useWidgetPreferenceStore((state) => state.order)
  const position = useWidgetPreferenceStore((state) => state.position)
  const positionContext = useWidgetPositionContext()

  const user = sidebarData.user
  const dropdownWidgets = order.filter(
    (key) =>
      resolveWidgetPosition(key, position[key], positionContext) ===
      'user-dropdown'
  )

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          render={
            <Button
              variant='ghost'
              className='relative h-8 w-8 rounded-full'
              aria-label={user.name}
            />
          }
        >
          <span className='relative inline-flex'>
            <Avatar className='h-8 w-8'>
              <AvatarImage src={user.avatar} alt={user.name} />
              <AvatarFallback>
                {user.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className='absolute end-0 bottom-0 size-2.5 rounded-full bg-green-500 ring-2 ring-background' />
          </span>
        </DropdownMenuTrigger>
        <DropdownMenuContent className='w-60' align='end'>
          <DropdownMenuLabel className='font-normal'>
            <div className='flex items-center gap-2'>
              <Avatar className='h-10 w-10'>
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback>
                  {user.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className='flex flex-col gap-0.5'>
                <p className='text-sm leading-none font-medium'>{user.name}</p>
                <p className='text-xs leading-none text-muted-foreground'>
                  {user.email}
                </p>
              </div>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem render={<Link to='/profile' />}>
              <User aria-hidden='true' />
              {t('nav.userMenu.profile')}
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link to='/settings/account' />}>
              <Settings aria-hidden='true' />
              {t('nav.userMenu.settings')}
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link to='/help-center' />}>
              <CircleHelp aria-hidden='true' />
              {t('nav.items.helpCenter')}
            </DropdownMenuItem>
          </DropdownMenuGroup>
          {dropdownWidgets.length > 0 && (
            <>
              <DropdownMenuSeparator />
              <div
                className='flex flex-wrap items-center gap-1 px-1 py-1'
                data-slot='user-dropdown-widgets'
              >
                {dropdownWidgets.map((key) => (
                  <WidgetRenderer key={key} widgetKey={key} />
                ))}
              </div>
            </>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem variant='destructive' onClick={() => setOpen(true)}>
            <LogOut aria-hidden='true' />
            {t('nav.userMenu.signOut')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <SignOutDialog open={!!open} onOpenChange={setOpen} />
    </>
  )
}
