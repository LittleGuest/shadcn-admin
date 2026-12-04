import { LogOut } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAppPreferenceStore } from '@/stores/app-preference-store'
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
}

/**
 * Renders a single configurable widget by key.
 * Shared by the header widgets and the user dropdown (`user-dropdown` position).
 */
export function WidgetRenderer({ widgetKey }: WidgetRendererProps) {
  // `app.enablePreferences`: the drawer itself stays mounted (Alt+P opens it),
  // only its trigger disappears.
  const enablePreferences = useAppPreferenceStore(
    (state) => state.enablePreferences
  )

  switch (widgetKey) {
    case 'globalSearch':
      return <Search />
    case 'preferences':
      return <ConfigDrawer showTrigger={enablePreferences} />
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
