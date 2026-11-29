import { getRouteApi } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Page } from '@/components/layout/page'
import { UsersDialogs } from './components/users-dialogs'
import { UsersPrimaryButtons } from './components/users-primary-buttons'
import { UsersProvider } from './components/users-provider'
import { UsersTable } from './components/users-table'
import { users } from './data/users'

const route = getRouteApi('/_authenticated/users/')

export function Users() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const { t } = useTranslation()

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
