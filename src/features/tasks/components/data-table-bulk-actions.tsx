import { useState } from 'react'
import { type Table } from '@tanstack/react-table'
import { Trash2, CircleArrowUp, ArrowUpDown, Download } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { tasksApi } from '@/lib/api/tasks'
import { ApiError } from '@/lib/api/client'
import { queryClient } from '@/lib/query-client'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { DataTableBulkActions as BulkActionsToolbar } from '@/components/data-table'
import { priorities, statuses } from '../data/data'
import { type Task } from '../data/schema'
import { TasksMultiDeleteDialog } from './tasks-multi-delete-dialog'

type DataTableBulkActionsProps<TData> = {
  table: Table<TData>
}

export function DataTableBulkActions<TData>({
  table,
}: DataTableBulkActionsProps<TData>) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const selectedRows = table.getFilteredSelectedRowModel().rows
  const { t } = useTranslation()
  const statusLabel = (value: string) =>
    t(
      statuses.find((status) => status.value === value)?.labelKey ??
        'tasks.columns.status'
    )
  const priorityLabel = (value: string) =>
    t(
      priorities.find((priority) => priority.value === value)?.labelKey ??
        'tasks.columns.priority'
    )

  const handleBulkStatusChange = (status: string) => {
    const selectedTasks = selectedRows.map((row) => row.original as Task)
    void Promise.all(
      selectedTasks.map((task) =>
        tasksApi.update(task.id, { title: task.title, status })
      )
    )
      .then(() => {
        table.resetRowSelection()
        toast.success(
          t('tasks.bulk.statusUpdated', {
            count: selectedTasks.length,
            status: statusLabel(status),
          })
        )
        return queryClient.invalidateQueries({ queryKey: ['tasks'] })
      })
      .catch((error) =>
        toast.error(
          error instanceof ApiError ? error.message : t('common.toast.error')
        )
      )
  }

  const handleBulkPriorityChange = (priority: string) => {
    const selectedTasks = selectedRows.map((row) => row.original as Task)
    void Promise.all(
      selectedTasks.map((task) =>
        tasksApi.update(task.id, { title: task.title, priority })
      )
    )
      .then(() => {
        table.resetRowSelection()
        toast.success(
          t('tasks.bulk.priorityUpdated', {
            count: selectedTasks.length,
            priority: priorityLabel(priority),
          })
        )
        return queryClient.invalidateQueries({ queryKey: ['tasks'] })
      })
      .catch((error) =>
        toast.error(
          error instanceof ApiError ? error.message : t('common.toast.error')
        )
      )
  }

  const handleBulkExport = () => {
    const selectedTasks = selectedRows.map((row) => row.original as Task)
    const header = 'id,title,status,label,priority'
    const rows = selectedTasks.map((task) =>
      [task.id, task.title, task.status, task.label, task.priority]
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(',')
    )
    const blob = new Blob([[header, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8',
    })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'tasks.csv'
    anchor.click()
    URL.revokeObjectURL(url)
    table.resetRowSelection()
    toast.success(t('tasks.bulk.exported', { count: selectedTasks.length }))
  }

  return (
    <>
      <BulkActionsToolbar
        table={table}
        entityName={t('tasks.entity')}
        entityNamePlural={t('tasks.entityPlural')}
      >
        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger
              render={
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant='outline'
                      size='icon'
                      className='size-8'
                      aria-label={t('tasks.bulk.updateStatus')}
                      title={t('tasks.bulk.updateStatus')}
                    />
                  }
                />
              }
            >
              <CircleArrowUp />
              <span className='sr-only'>{t('tasks.bulk.updateStatus')}</span>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t('tasks.bulk.updateStatus')}</p>
            </TooltipContent>
          </Tooltip>
          <DropdownMenuContent sideOffset={14}>
            {statuses.map((status) => (
              <DropdownMenuItem
                key={status.value}
                onClick={() => handleBulkStatusChange(status.value)}
              >
                {status.icon && (
                  <status.icon className='size-4 text-muted-foreground' />
                )}
                {t(status.labelKey)}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger
              render={
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant='outline'
                      size='icon'
                      className='size-8'
                      aria-label={t('tasks.bulk.updatePriority')}
                      title={t('tasks.bulk.updatePriority')}
                    />
                  }
                />
              }
            >
              <ArrowUpDown />
              <span className='sr-only'>{t('tasks.bulk.updatePriority')}</span>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t('tasks.bulk.updatePriority')}</p>
            </TooltipContent>
          </Tooltip>
          <DropdownMenuContent sideOffset={14}>
            {priorities.map((priority) => (
              <DropdownMenuItem
                key={priority.value}
                onClick={() => handleBulkPriorityChange(priority.value)}
              >
                {priority.icon && (
                  <priority.icon className='size-4 text-muted-foreground' />
                )}
                {t(priority.labelKey)}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant='outline'
                size='icon'
                onClick={() => handleBulkExport()}
                className='size-8'
                aria-label={t('tasks.bulk.export')}
                title={t('tasks.bulk.export')}
              />
            }
          >
            <Download />
            <span className='sr-only'>{t('tasks.bulk.export')}</span>
          </TooltipTrigger>
          <TooltipContent>
            <p>{t('tasks.bulk.export')}</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant='destructive'
                size='icon'
                onClick={() => setShowDeleteConfirm(true)}
                className='size-8'
                aria-label={t('tasks.bulk.delete')}
                title={t('tasks.bulk.delete')}
              />
            }
          >
            <Trash2 />
            <span className='sr-only'>{t('tasks.bulk.delete')}</span>
          </TooltipTrigger>
          <TooltipContent>
            <p>{t('tasks.bulk.delete')}</p>
          </TooltipContent>
        </Tooltip>
      </BulkActionsToolbar>

      <TasksMultiDeleteDialog
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
        table={table}
      />
    </>
  )
}
