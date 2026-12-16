'use client'

import { useState } from 'react'
import { type Table } from '@tanstack/react-table'
import { AlertTriangle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { tasksApi } from '@/lib/api/tasks'
import { ApiError } from '@/lib/api/client'
import { queryClient } from '@/lib/query-client'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ConfirmDialog } from '@/components/confirm-dialog'

type TaskMultiDeleteDialogProps<TData> = {
  open: boolean
  onOpenChange: (open: boolean) => void
  table: Table<TData>
}

export function TasksMultiDeleteDialog<TData>({
  open,
  onOpenChange,
  table,
}: TaskMultiDeleteDialogProps<TData>) {
  const [value, setValue] = useState('')
  const { t } = useTranslation()
  const confirmWord = t('common.delete.confirmWord')

  const selectedRows = table.getFilteredSelectedRowModel().rows

  const handleDelete = () => {
    if (value.trim() !== confirmWord) {
      toast.error(t('common.delete.typeError', { word: confirmWord }))
      return
    }

    onOpenChange(false)

    const ids = selectedRows
      .map((row) => (row.original as { id?: string } | undefined)?.id)
      .filter((id): id is string => Boolean(id))
    if (ids.length === 0) {
      setValue('')
      table.resetRowSelection()
      return
    }
    void tasksApi
      .removeMany(ids)
      .then(() => {
        setValue('')
        table.resetRowSelection()
        toast.success(t('tasks.delete.deleteCount', { count: ids.length }))
        return queryClient.invalidateQueries({ queryKey: ['tasks'] })
      })
      .catch((error) =>
        toast.error(
          error instanceof ApiError ? error.message : t('common.toast.error')
        )
      )
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      form='tasks-multi-delete-form'
      disabled={value.trim() !== confirmWord}
      title={
        <span className='text-destructive'>
          <AlertTriangle
            className='me-1 inline-block stroke-destructive'
            size={18}
          />{' '}
          {t('tasks.delete.multiTitle', { count: selectedRows.length })}
        </span>
      }
      desc={
        <form
          id='tasks-multi-delete-form'
          onSubmit={(e) => {
            e.preventDefault()
            handleDelete()
          }}
          className='space-y-4'
        >
          <p className='mb-2'>{t('tasks.delete.multiDesc')}</p>

          <Label className='my-4 flex flex-col items-start gap-1.5'>
            <span className=''>
              {t('common.delete.typeConfirm', { word: confirmWord })}
            </span>
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={t('common.delete.typeConfirmPlaceholder', {
                word: confirmWord,
              })}
              autoFocus
            />
          </Label>

          <Alert variant='destructive'>
            <AlertTitle>{t('common.delete.warning')}</AlertTitle>
            <AlertDescription>
              {t('common.delete.warningDesc')}
            </AlertDescription>
          </Alert>
        </form>
      }
      confirmText={t('common.actions.delete')}
      destructive
    />
  )
}
