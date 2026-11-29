import { Outlet } from '@tanstack/react-router'
import { Monitor, Bell, Palette, Wrench, UserCog } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Page } from '@/components/layout/page'
import { SidebarNav } from './components/sidebar-nav'

const sidebarNavItems = [
  {
    title: 'settings.nav.profile',
    href: '/settings',
    icon: <UserCog size={18} />,
  },
  {
    title: 'settings.nav.account',
    href: '/settings/account',
    icon: <Wrench size={18} />,
  },
  {
    title: 'settings.nav.appearance',
    href: '/settings/appearance',
    icon: <Palette size={18} />,
  },
  {
    title: 'settings.nav.notifications',
    href: '/settings/notifications',
    icon: <Bell size={18} />,
  },
  {
    title: 'settings.nav.display',
    href: '/settings/display',
    icon: <Monitor size={18} />,
  },
]

export function Settings() {
  const { t } = useTranslation()
  return (
    <>
      <Page
        title={t('settings.title')}
        description={t('settings.description')}
        fixed
        className='flex flex-1 flex-col'
      >
        <div className='flex flex-1 flex-col space-y-2 overflow-hidden md:space-y-2 lg:flex-row lg:space-y-0 lg:space-x-12'>
          <aside className='top-0 lg:sticky lg:w-1/5'>
            <SidebarNav items={sidebarNavItems} />
          </aside>
          <div className='flex w-full overflow-y-hidden p-1'>
            <Outlet />
          </div>
        </div>
      </Page>
    </>
  )
}
