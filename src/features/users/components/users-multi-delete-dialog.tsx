'use client'

import { useState } from 'react'
import { type Table } from '@tanstack/react-table'
import { AlertTriangle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { usersApi } from '@/lib/api/users'
import { ApiError } from '@/lib/api/client'
import { queryClient } from '@/lib/query-client'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ConfirmDialog } from '@/components/confirm-dialog'

type UserMultiDeleteDialogProps<TData> = {
  open: boolean
  onOpenChange: (open: boolean) => void
  table: Table<TData>
}

export function UsersMultiDeleteDialog<TData>({
  open,
  onOpenChange,
  table,
}: UserMultiDeleteDialogProps<TData>) {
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
    void usersApi
      .removeMany(ids)
      .then(() => {
        setValue('')
        table.resetRowSelection()
        toast.success(t('users.delete.deleteCount', { count: ids.length }))
        return queryClient.invalidateQueries({ queryKey: ['users'] })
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
      form='users-multi-delete-form'
      disabled={value.trim() !== confirmWord}
      title={
        <span className='text-destructive'>
          <AlertTriangle
            className='me-1 inline-block stroke-destructive'
            size={18}
          />{' '}
          {t('users.delete.multiTitle', { count: selectedRows.length })}
        </span>
      }
      desc={
        <form
          id='users-multi-delete-form'
          onSubmit={(e) => {
            e.preventDefault()
            handleDelete()
          }}
          className='space-y-4'
        >
          <p className='mb-2'>{t('users.delete.multiDesc')}</p>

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
