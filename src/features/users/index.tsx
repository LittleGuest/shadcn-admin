import { useTranslation } from 'react-i18next'
import {
  useTabPageNavigate,
  useTabPageSearch,
} from '@/context/tab-page-context'
import { Page } from '@/components/layout/page'
import { UsersDialogs } from './components/users-dialogs'
import { UsersPrimaryButtons } from './components/users-primary-buttons'
import { UsersProvider } from './components/users-provider'
import { UsersTable } from './components/users-table'
import { users } from './data/users'

export function Users() {
  // Search comes from the tab snapshot so the page keeps working when the
  // tabbar keep-alive hosts it outside the router outlet.
  const search = useTabPageSearch()
  const navigate = useTabPageNavigate()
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
