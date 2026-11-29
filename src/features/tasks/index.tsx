import { useTranslation } from 'react-i18next'
import { Page } from '@/components/layout/page'
import { TasksDialogs } from './components/tasks-dialogs'
import { TasksPrimaryButtons } from './components/tasks-primary-buttons'
import { TasksProvider } from './components/tasks-provider'
import { TasksTable } from './components/tasks-table'
import { tasks } from './data/tasks'

export function Tasks() {
  const { t } = useTranslation()
  return (
    <TasksProvider>
      <Page
        title={t('tasks.title')}
        description={t('tasks.description')}
        extra={<TasksPrimaryButtons />}
        className='flex flex-1 flex-col gap-4 sm:gap-6'
      >
        <TasksTable data={tasks} />
      </Page>

      <TasksDialogs />
    </TasksProvider>
  )
}
