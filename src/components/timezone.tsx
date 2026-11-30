import { useState } from 'react'
import { Globe } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { TIMEZONE_OPTIONS, useTimezoneStore } from '@/stores/timezone-store'
import {
  type PopupChangeDetails,
  useGlobalEscapeGuard,
} from '@/hooks/use-global-escape-guard'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

/**
 * Controlled timezone dialog. vben's `TimezoneButton` exposes `open()` so the
 * user-dropdown menu item can trigger it with the button hidden; here the
 * dialog itself is simply controlled from the outside.
 */
export function TimezoneDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t } = useTranslation()
  const timezone = useTimezoneStore((state) => state.timezone)
  const setTimezone = useTimezoneStore((state) => state.setTimezone)
  const [draft, setDraft] = useState(timezone)
  const guardEscape = useGlobalEscapeGuard()

  const handleOpenChange = (next: boolean, details?: PopupChangeDetails) => {
    if (!next && guardEscape(details)) return
    if (next) setDraft(timezone)
    onOpenChange(next)
  }

  const handleSave = () => {
    setTimezone(draft)
    onOpenChange(false)
    toast.success(t('common.timezone.setSuccess'))
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='sm:max-w-sm'>
        <DialogHeader>
          <DialogTitle>{t('common.timezone.setTimezone')}</DialogTitle>
        </DialogHeader>
        <RadioGroup
          value={draft}
          onValueChange={(value) => setDraft(value as string)}
          aria-label={t('common.timezone.setTimezone')}
          className='gap-3'
        >
          {TIMEZONE_OPTIONS.map((option) => {
            const id = `timezone-${option.value}`
            return (
              <div key={option.value} className='flex items-center gap-2'>
                <RadioGroupItem id={id} value={option.value} />
                <label htmlFor={id} className='cursor-pointer text-sm'>
                  {option.label}
                </label>
              </div>
            )
          })}
        </RadioGroup>
        <DialogFooter>
          <Button type='button' onClick={handleSave}>
            {t('common.timezone.confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function Timezone() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        variant='ghost'
        size='icon'
        className='rounded-full'
        aria-label={t('common.timezone.setTimezone')}
        onClick={() => setOpen(true)}
      >
        <Globe className='size-[1.2rem]' />
      </Button>
      <TimezoneDialog open={open} onOpenChange={setOpen} />
    </>
  )
}
