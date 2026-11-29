import { LogOut } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { WidgetKey } from '@/stores/widget-preference-store'
import useDialogState from '@/hooks/use-dialog-state'
import { Button } from '@/components/ui/button'
import { ConfigDrawer } from '@/components/config-drawer'
import { FullScreen } from '@/components/fullscreen'
import { LanguageSwitch } from '@/components/language-switch'
import { LockScreenButton } from '@/components/lock-screen'
import { Notification } from '@/components/notification'
import { RefreshButton } from '@/components/refresh'
import { Search } from '@/components/search'
import { SignOutDialog } from '@/components/sign-out-dialog'
import { ThemeSwitch } from '@/components/theme-switch'
import { Timezone } from '@/components/timezone'

function LogoutButton() {
  const [open, setOpen] = useDialogState()
  const { t } = useTranslation()

  return (
    <>
      <Button
        variant='ghost'
        size='icon'
        className='rounded-full'
        aria-label={t('common.actions.signOut')}
        onClick={() => setOpen(true)}
      >
        <LogOut aria-hidden='true' />
      </Button>
      <SignOutDialog open={!!open} onOpenChange={setOpen} />
    </>
  )
}

type WidgetRendererProps = {
  widgetKey: WidgetKey
  /** Extra classes for the global search widget. */
  searchClassName?: string
}

/**
 * Renders a single configurable widget by key.
 * Shared by the header widgets and the user dropdown (`user-dropdown` position).
 */
export function WidgetRenderer({
  widgetKey,
  searchClassName = '',
}: WidgetRendererProps) {
  switch (widgetKey) {
    case 'globalSearch':
      return <Search className={searchClassName} />
    case 'preferences':
      return <ConfigDrawer />
    case 'themeToggle':
      return <ThemeSwitch />
    case 'languageToggle':
      return <LanguageSwitch />
    case 'timezone':
      return <Timezone />
    case 'fullscreen':
      return <FullScreen />
    case 'refresh':
      return <RefreshButton />
    case 'notification':
      return <Notification />
    case 'lockScreenBtn':
      return <LockScreenButton />
    case 'logoutBtn':
      return <LogoutButton />
  }
}
