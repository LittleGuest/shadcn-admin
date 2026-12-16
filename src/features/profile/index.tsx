import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { profileApi } from '@/lib/api/profile'
import { useAuthStore } from '@/stores/auth-store'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { sidebarData } from '@/components/layout/data/sidebar-data'
import { Main } from '@/components/layout/main'
import { BaseSetting } from './base-setting'
import { NotificationSetting } from './notification-setting'
import { PasswordSetting } from './password-setting'
import { SecuritySetting } from './security-setting'

type ProfileTab = 'basic' | 'security' | 'password' | 'notice'

const tabs: ProfileTab[] = ['basic', 'security', 'password', 'notice']

export function Profile() {
  const { t } = useTranslation()
  const sessionUser = useAuthStore((state) => state.auth.user)
  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: profileApi.get,
  })
  const user = {
    name: profile?.realName || sessionUser?.realName || sidebarData.user.name,
    email: profile?.email || sessionUser?.email || sidebarData.user.email,
    avatar: profile?.avatar || sessionUser?.avatar || sidebarData.user.avatar,
  }
  const [activeTab, setActiveTab] = useState<ProfileTab>('basic')

  return (
    <>
      <Main>
        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as ProfileTab)}
          orientation='vertical'
          className='flex size-full flex-col gap-4 lg:flex-row'
        >
          <Card className='w-full flex-none px-6 py-6 lg:w-1/6'>
            <div className='mt-4 flex flex-col items-center gap-4'>
              <Avatar className='size-20'>
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback>
                  {user.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className='text-lg font-semibold'>{user.name}</span>
              <span className='text-sm text-foreground/80'>{user.email}</span>
            </div>
            <Separator className='my-4' />
            <TabsList className='grid h-auto w-full grid-cols-1 gap-1 bg-card'>
              {tabs.map((tab) => (
                <TabsTrigger
                  key={tab}
                  value={tab}
                  className='h-12 justify-start text-muted-foreground data-active:bg-primary data-active:text-primary-foreground'
                >
                  {t(`profile.tabs.${tab}`)}
                </TabsTrigger>
              ))}
            </TabsList>
          </Card>
          <Card className='w-full flex-auto px-8 py-8 lg:ml-4 lg:w-5/6'>
            <TabsContent value='basic'>
              <BaseSetting key={profile?.id ?? 'anonymous'} profile={profile} />
            </TabsContent>
            <TabsContent value='security'>
              <SecuritySetting key={profile?.id ?? 'anonymous'} profile={profile} />
            </TabsContent>
            <TabsContent value='password'>
              <PasswordSetting />
            </TabsContent>
            <TabsContent value='notice'>
              <NotificationSetting key={profile?.id ?? 'anonymous'} profile={profile} />
            </TabsContent>
          </Card>
        </Tabs>
      </Main>
    </>
  )
}
