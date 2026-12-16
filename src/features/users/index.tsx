import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { usersApi } from '@/lib/api/users'
import {
  useTabPageNavigate,
  useTabPageSearch,
} from '@/context/tab-page-context'
import { Page } from '@/components/layout/page'
import { UsersDialogs } from './components/users-dialogs'
import { UsersPrimaryButtons } from './components/users-primary-buttons'
import { UsersProvider } from './components/users-provider'
import { UsersTable } from './components/users-table'
import { type User } from './data/schema'

export function Users() {
  const search = useTabPageSearch()
  const navigate = useTabPageNavigate()
  const { t } = useTranslation()
  const { data } = useQuery({ queryKey: ['users'], queryFn: usersApi.list })
  const users: User[] = useMemo(
    () =>
      (data ?? []).map((user) => ({
        ...user,
        createdAt: new Date(user.createdAt),
        updatedAt: new Date(user.updatedAt),
      })),
    [data]
  )

  return (
    <UsersProvider>
      <Page
        title={t('users.title')}
        description={t('users.description')}
        extra={<UsersPrimaryButtons />}
        className='flex flex-1 flex-col gap-4 sm:gap-6'
      >
        <UsersTable data={users} search={search} navigate={navigate} />
      </Page>

      <UsersDialogs />
    </UsersProvider>
  )
}
