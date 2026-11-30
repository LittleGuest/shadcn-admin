import { useRef, useState } from 'react'
import { Link, useRouter } from '@tanstack/react-router'
import { type Locale } from '@/locales/i18n'
import { LANGUAGE_MAP, default as useLocale } from '@/locales/use-locale'
import {
  BookOpenText,
  CircleHelp,
  Globe,
  Languages,
  LockKeyhole,
  LogOut,
  Maximize,
  Minimize,
  Moon,
  RotateCw,
  Search as SearchIcon,
  Settings,
  Sun,
  User,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { IconGithub } from '@/assets/brand-icons'
import { useTabbarStore } from '@/stores/tabbar-store'
import {
  resolveWidgetPosition,
  useWidgetPreferenceStore,
  type WidgetKey,
} from '@/stores/widget-preference-store'
import { cn } from '@/lib/utils'
import { useSearch } from '@/context/search-provider'
import { useTheme } from '@/context/theme-provider'
import { useWidgetPositionContext } from '@/hooks/use-widget-position'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ConfigDrawer } from '@/components/config-drawer'
import { sidebarData } from '@/components/layout/data/sidebar-data'
import { LockScreenDialog } from '@/components/lock-screen'
import {
  Notification,
  type NotificationHandle,
} from '@/components/notification'
import { SignOutDialog } from '@/components/sign-out-dialog'
import { TimezoneDialog } from '@/components/timezone'

// vben labels the shortcut `Alt` on Windows and `⌥` everywhere else.
const isWindowsOs =
  typeof navigator !== 'undefined' && /windows/i.test(navigator.userAgent)

const VBEN_DOC_URL = 'https://doc.vben.pro'
const VBEN_GITHUB_URL = 'https://github.com/vbenjs/vue-vben-admin'

/** vben's user-dropdown menu item chrome: `mx-1 … rounded-sm py-1 leading-8`. */
const menuItemClass = 'mx-1 rounded-sm py-1 leading-8'

const menuIcon = 'mr-2 size-4'

function openWindow(url: string) {
  window.open(url, '_blank', 'noopener,noreferrer')
}

function toggleFullscreen() {
  if (document.fullscreenElement) {
    document.exitFullscreen?.().catch(() => {})
  } else {
    document.documentElement.requestFullscreen?.().catch(() => {})
  }
}

/**
 * Header user dropdown, mirroring vben's `user-dropdown.vue`:
 * avatar + user info label (with the green dot and role badge), the app menus,
 * the lock / logout entries (shown only when their widget position is
 * `user-dropdown`, with the `⌥L` / `⌥Q` shortcut hints), then any widget
 * configured with the `user-dropdown` position rendered as menu items, and
 * finally the preferences entry.
 */
export function ProfileDropdown() {
  const { t } = useTranslation()
  const position = useWidgetPreferenceStore((state) => state.position)
  const visibility = useWidgetPreferenceStore((state) => state.visibility)
  const positionContext = useWidgetPositionContext()
  const { setOpen: setSearchOpen } = useSearch()
  const { theme, setTheme } = useTheme()
  const { locale, setLocale } = useLocale()
  const { invalidate } = useRouter()
  const refresh = useTabbarStore((state) => state.refresh)

  const user = sidebarData.user
  const [lockOpen, setLockOpen] = useState(false)
  const [signOutOpen, setSignOutOpen] = useState(false)
  const [timezoneOpen, setTimezoneOpen] = useState(false)
  const [preferencesOpen, setPreferencesOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [showLanguageList, setShowLanguageList] = useState(false)
  const notificationRef = useRef<NotificationHandle>(null)

  const resolve = (key: WidgetKey) => {
    const raw = resolveWidgetPosition(key, position[key], positionContext)
    return visibility[key] ? raw : 'none'
  }

  const menus = [
    {
      icon: <User className={menuIcon} />,
      key: 'profile',
      label: t('nav.userMenu.profile'),
      render: <Link to='/profile' />,
    },
    {
      icon: <BookOpenText className={menuIcon} />,
      key: 'document',
      label: t('common.widgets.document'),
      onSelect: () => openWindow(VBEN_DOC_URL),
      render: undefined,
    },
    {
      icon: <IconGithub className={menuIcon} />,
      key: 'github',
      label: 'GitHub',
      onSelect: () => openWindow(VBEN_GITHUB_URL),
      render: undefined,
    },
    {
      icon: <CircleHelp className={menuIcon} />,
      key: 'qa',
      label: t('common.widgets.qa'),
      onSelect: () => openWindow(`${VBEN_GITHUB_URL}/issues`),
      render: undefined,
    },
  ]

  const showLock = resolve('lockScreenBtn') === 'user-dropdown'
  const showLogout = resolve('logoutBtn') === 'user-dropdown'
  const showGlobalSearch = resolve('globalSearch') === 'user-dropdown'
  const showThemeToggle = resolve('themeToggle') === 'user-dropdown'
  const showLanguageToggle = resolve('languageToggle') === 'user-dropdown'
  const showTimezone = resolve('timezone') === 'user-dropdown'
  const showFullscreen = resolve('fullscreen') === 'user-dropdown'
  const showNotification = resolve('notification') === 'user-dropdown'
  const showRefresh = resolve('refresh') === 'user-dropdown'
  const showPreferences = resolve('preferences') === 'user-dropdown'
  const hasAnyQuickWidget =
    showGlobalSearch ||
    showThemeToggle ||
    showLanguageToggle ||
    showTimezone ||
    showFullscreen ||
    showNotification ||
    showRefresh

  const isDark = theme === 'dark'

  return (
    <>
      {showLock && (
        <LockScreenDialog open={lockOpen} onOpenChange={setLockOpen} />
      )}
      {showLogout && (
        <SignOutDialog open={signOutOpen} onOpenChange={setSignOutOpen} />
      )}
      {showPreferences && (
        <ConfigDrawer
          open={preferencesOpen}
          onOpenChange={setPreferencesOpen}
          showTrigger={false}
        />
      )}

      <DropdownMenu
        modal={false}
        onOpenChange={(next) => {
          setMenuOpen(next)
          if (!next) setShowLanguageList(false)
        }}
        open={menuOpen}
      >
        <DropdownMenuTrigger
          aria-label={user.name}
          className='mr-2 ml-1 cursor-pointer rounded-full p-1.5 hover:bg-accent hover:text-accent-foreground'
        >
          <span className='relative inline-flex'>
            <Avatar className='size-8'>
              <AvatarImage src={user.avatar} alt={user.name} />
              <AvatarFallback>
                {user.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className='absolute end-1 bottom-0 size-4 rounded-full border-2 border-background bg-green-500' />
          </span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='mr-2 min-w-60 p-0 pb-1'>
          <DropdownMenuLabel className='flex items-center p-3'>
            <span className='relative inline-flex'>
              <Avatar className='size-12'>
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback>
                  {user.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className='absolute end-1 bottom-0 size-4 rounded-full border-2 border-background bg-green-500' />
            </span>
            <div className='ml-2 w-full'>
              <div className='mb-1 flex items-center text-sm font-medium text-foreground'>
                {user.name}
                {user.tagText && (
                  <Badge className='ml-2 text-green-400' variant='secondary'>
                    {user.tagText}
                  </Badge>
                )}
              </div>
              <div className='text-xs font-normal text-muted-foreground'>
                {user.email}
              </div>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />

          {menus.map((menu) =>
            menu.render ? (
              <DropdownMenuItem
                key={menu.key}
                className={menuItemClass}
                render={menu.render}
              >
                {menu.icon}
                {menu.label}
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem
                key={menu.key}
                className={menuItemClass}
                onClick={menu.onSelect}
              >
                {menu.icon}
                {menu.label}
              </DropdownMenuItem>
            )
          )}

          {(showLock || showLogout) && (
            <>
              {showLock && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className={menuItemClass}
                    onClick={() => setLockOpen(true)}
                  >
                    <LockKeyhole className={menuIcon} />
                    {t('common.lockScreen.title')}
                    <DropdownMenuShortcut>
                      {isWindowsOs ? 'Alt' : '⌥'} L
                    </DropdownMenuShortcut>
                  </DropdownMenuItem>
                </>
              )}
              {showLogout && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className={menuItemClass}
                    onClick={() => setSignOutOpen(true)}
                  >
                    <LogOut className={menuIcon} />
                    {t('common.actions.signOut')}
                    <DropdownMenuShortcut>
                      {isWindowsOs ? 'Alt' : '⌥'} Q
                    </DropdownMenuShortcut>
                  </DropdownMenuItem>
                </>
              )}
            </>
          )}

          {hasAnyQuickWidget && (
            <>
              <DropdownMenuSeparator />
              {showGlobalSearch && (
                <DropdownMenuItem
                  className={menuItemClass}
                  onClick={() => setSearchOpen(true)}
                >
                  <SearchIcon className={menuIcon} />
                  {t('common.widgets.globalSearch')}
                </DropdownMenuItem>
              )}
              {showThemeToggle && (
                <DropdownMenuItem
                  className={menuItemClass}
                  closeOnClick={false}
                  onClick={() => setTheme(isDark ? 'light' : 'dark')}
                >
                  {isDark ? (
                    <Sun className={menuIcon} />
                  ) : (
                    <Moon className={menuIcon} />
                  )}
                  {t('common.theme.title')}
                </DropdownMenuItem>
              )}
              {showLanguageToggle && (
                <>
                  <DropdownMenuItem
                    className={menuItemClass}
                    closeOnClick={false}
                    onClick={() => setShowLanguageList((value) => !value)}
                  >
                    <Languages className={menuIcon} />
                    {t('common.settings.widget.languageToggle')}
                  </DropdownMenuItem>
                  {showLanguageList &&
                    (
                      Object.entries(LANGUAGE_MAP) as [
                        Locale,
                        { label: string },
                      ][]
                    ).map(([value, { label }]) => (
                      <DropdownMenuItem
                        key={value}
                        className='mx-1 rounded-sm py-1 pl-8 leading-8'
                        onClick={() => {
                          setLocale(value)
                          setMenuOpen(false)
                        }}
                      >
                        <span
                          className={cn(
                            'mr-2 size-1.5 rounded-full',
                            locale === value && 'bg-foreground'
                          )}
                        />
                        {label}
                      </DropdownMenuItem>
                    ))}
                </>
              )}
              {showTimezone && (
                <DropdownMenuItem
                  className={menuItemClass}
                  onClick={() => setTimezoneOpen(true)}
                >
                  <Globe className={menuIcon} />
                  {t('common.timezone.setTimezone')}
                </DropdownMenuItem>
              )}
              {showFullscreen && (
                <DropdownMenuItem
                  className={menuItemClass}
                  onClick={toggleFullscreen}
                >
                  {document.fullscreenElement ? (
                    <Minimize className={menuIcon} />
                  ) : (
                    <Maximize className={menuIcon} />
                  )}
                  {t('common.settings.widget.fullscreen')}
                </DropdownMenuItem>
              )}
              {showNotification && (
                <DropdownMenuItem
                  className={menuItemClass}
                  closeOnClick={false}
                  onClick={() => notificationRef.current?.toggle()}
                >
                  <span className='mr-2 flex items-center'>
                    <Notification ref={notificationRef} />
                  </span>
                  {t('common.notifications.title')}
                </DropdownMenuItem>
              )}
              {showRefresh && (
                <DropdownMenuItem
                  className={menuItemClass}
                  onClick={() => {
                    refresh()
                    void invalidate()
                  }}
                >
                  <RotateCw className={menuIcon} />
                  {t('common.actions.refresh')}
                </DropdownMenuItem>
              )}
            </>
          )}

          {(hasAnyQuickWidget || showLock || showLogout || showPreferences) && (
            <DropdownMenuSeparator />
          )}
          {showPreferences && (
            <DropdownMenuItem
              className={menuItemClass}
              onClick={() => setPreferencesOpen(true)}
            >
              <Settings className={menuIcon} />
              {t('common.widgets.preferences')}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <TimezoneDialog open={timezoneOpen} onOpenChange={setTimezoneOpen} />
    </>
  )
}
