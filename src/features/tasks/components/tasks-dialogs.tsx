import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { tasksApi } from '@/lib/api/tasks'
import { ApiError } from '@/lib/api/client'
import { queryClient } from '@/lib/query-client'
import { showSubmittedData } from '@/lib/show-submitted-data'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { TasksImportDialog } from './tasks-import-dialog'
import { TasksMutateDrawer } from './tasks-mutate-drawer'
import { useTasks } from './tasks-provider'

export function TasksDialogs() {
  const { open, setOpen, currentRow, setCurrentRow } = useTasks()
  const { t } = useTranslation()
  return (
    <>
      <TasksMutateDrawer
        key='task-create'
        open={open === 'create'}
        onOpenChange={() => setOpen('create')}
      />

      <TasksImportDialog
        key='tasks-import'
        open={open === 'import'}
        onOpenChange={() => setOpen('import')}
      />

      {currentRow && (
        <>
          <TasksMutateDrawer
            key={`task-update-${currentRow.id}`}
            open={open === 'update'}
            onOpenChange={() => {
              setOpen('update')
              setTimeout(() => {
                setCurrentRow(null)
              }, 500)
            }}
            currentRow={currentRow}
          />

          <ConfirmDialog
            key='task-delete'
            destructive
            open={open === 'delete'}
            onOpenChange={() => {
              setOpen('delete')
              setTimeout(() => {
                setCurrentRow(null)
              }, 500)
            }}
            handleConfirm={() => {
              setOpen(null)
              setTimeout(() => {
                setCurrentRow(null)
              }, 500)
              showSubmittedData(currentRow, t('tasks.delete.deleted'))
              void tasksApi
                .remove(currentRow.id)
                .then(() =>
                  queryClient.invalidateQueries({ queryKey: ['tasks'] })
                )
                .catch((error) =>
                  toast.error(
                    error instanceof ApiError
                      ? error.message
                      : t('common.toast.error')
                  )
                )
            }}
            className='max-w-md'
            title={t('tasks.delete.title', { id: currentRow.id })}
            desc={t('tasks.delete.desc', { id: currentRow.id })}
            confirmText={t('common.actions.delete')}
          />
        </>
      )}
    </>
  )
}
