import { useMemo } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { tasksApi } from '@/lib/api/tasks'
import { ApiError } from '@/lib/api/client'
import { queryClient } from '@/lib/query-client'
import { showSubmittedData } from '@/lib/show-submitted-data'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'

const createFormSchema = (t: TFunction) =>
  z.object({
    file: z
      .instanceof(FileList)
      .refine((files) => files.length > 0, {
        message: t('tasks.importDialog.uploadRequired'),
      })
      .refine(
        (files) => ['text/csv'].includes(files?.[0]?.type),
        t('tasks.importDialog.csvOnly')
      ),
  })

type TaskImportDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function TasksImportDialog({
  open,
  onOpenChange,
}: TaskImportDialogProps) {
  const { t } = useTranslation()
  const formSchema = useMemo(() => createFormSchema(t), [t])
  const form = useForm<z.infer<ReturnType<typeof createFormSchema>>>({
    resolver: zodResolver(formSchema),
    defaultValues: { file: undefined },
  })

  const fileRef = form.register('file')

  const onSubmit = () => {
    const file = form.getValues('file')

    if (file && file[0]) {
      const selected = file[0]
      const fileDetails = {
        name: selected.name,
        size: selected.size,
        type: selected.type,
      }
      showSubmittedData(fileDetails, t('tasks.importDialog.success'))
      void selected
        .text()
        .then((content) => tasksApi.importCsv(content))
        .then(() => queryClient.invalidateQueries({ queryKey: ['tasks'] }))
        .catch((error) =>
          toast.error(
            error instanceof ApiError ? error.message : t('common.toast.error')
          )
        )
    }
    onOpenChange(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        onOpenChange(val)
        form.reset()
      }}
    >
      <DialogContent className='gap-2 sm:max-w-sm'>
        <DialogHeader className='text-start'>
          <DialogTitle>{t('tasks.importDialog.title')}</DialogTitle>
          <DialogDescription>{t('tasks.importDialog.desc')}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form id='task-import-form' onSubmit={form.handleSubmit(onSubmit)}>
            <FormField
              control={form.control}
              name='file'
              render={() => (
                <FormItem className='my-2'>
                  <FormLabel>{t('tasks.importDialog.file')}</FormLabel>
                  <FormControl>
                    <Input
                      type='file'
                      accept='text/csv'
                      {...fileRef}
                      className='h-8 py-0'
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
        <DialogFooter className='gap-2'>
          <DialogClose render={<Button variant='outline' />}>
            {t('common.actions.close')}
          </DialogClose>
          <Button type='submit' form='task-import-form'>
            {t('tasks.importDialog.submit')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
