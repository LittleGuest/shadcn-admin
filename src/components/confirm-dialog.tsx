import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import {
  isEscapeReason,
  type PopupChangeDetails,
  useGlobalEscapeGuard,
} from '@/hooks/use-global-escape-guard'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'

type ConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean, details?: PopupChangeDetails) => void
  title: React.ReactNode
  disabled?: boolean
  /**
   * Allow `Esc` to close the dialog. Mirrors vben's `closeOnPressEscape`.
   * Defaults to `true`; set to `false` for dialogs that must always stay open
   * (e.g. the "new version available" notice).
   */
  closeOnEscape?: boolean
  desc: React.JSX.Element | string
  cancelBtnText?: string
  confirmText?: React.ReactNode
  destructive?: boolean
  isLoading?: boolean
  className?: string
  children?: React.ReactNode
} & (
  | { form: string; handleConfirm?: undefined }
  | { form?: undefined; handleConfirm: () => void }
)

export function ConfirmDialog(props: ConfirmDialogProps) {
  const {
    title,
    desc,
    children,
    className,
    confirmText,
    cancelBtnText,
    destructive,
    isLoading,
    disabled = false,
    closeOnEscape = true,
    form,
    handleConfirm,
    open,
    onOpenChange,
    ...actions
  } = props
  const { t } = useTranslation()
  const guardEscape = useGlobalEscapeGuard()
  return (
    <AlertDialog
      {...actions}
      open={open}
      onOpenChange={(nextOpen, details) => {
        if (!nextOpen) {
          if (!closeOnEscape && isEscapeReason(details)) return
          if (guardEscape(details)) return
        }
        onOpenChange(nextOpen)
      }}
    >
      <AlertDialogContent className={cn(className)}>
        <AlertDialogHeader className='text-start'>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription render={<div>{desc}</div>} />
        </AlertDialogHeader>
        {children}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>
            {cancelBtnText ?? t('common.dialog.cancel')}
          </AlertDialogCancel>
          <Button
            type={form ? 'submit' : 'button'}
            form={form}
            onClick={handleConfirm}
            variant={destructive ? 'destructive' : 'default'}
            disabled={disabled || isLoading}
          >
            {confirmText ?? t('common.dialog.continue')}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
