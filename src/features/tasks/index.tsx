import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { tasksApi } from '@/lib/api/tasks'
import { Page } from '@/components/layout/page'
import { TasksDialogs } from './components/tasks-dialogs'
import { TasksPrimaryButtons } from './components/tasks-primary-buttons'
import { TasksProvider } from './components/tasks-provider'
import { TasksTable } from './components/tasks-table'
import { type Task } from './data/schema'

export function Tasks() {
  const { t } = useTranslation()
  const { data } = useQuery({ queryKey: ['tasks'], queryFn: tasksApi.list })
  const tasks: Task[] = useMemo(
    () =>
      (data ?? []).map((task) => ({
        ...task,
        dueDate: task.dueDate ? new Date(task.dueDate) : null,
        createdAt: new Date(task.createdAt),
        updatedAt: new Date(task.updatedAt),
      })),
    [data]
  )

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
