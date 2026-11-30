import { useEffect, useRef, useState } from 'react'
import { LockKeyhole } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/stores/auth-store'
import { useLockScreenStore } from '@/stores/lock-screen-store'
import {
  type PopupChangeDetails,
  useGlobalEscapeGuard,
} from '@/hooks/use-global-escape-guard'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { sidebarData } from '@/components/layout/data/sidebar-data'
import { PasswordInput } from '@/components/password-input'

const user = sidebarData.user

type LockScreenDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * The password form inside the lock modal. It is mounted per dialog open, so
 * every open starts from an empty field like vben's `onOpenChange` reset.
 */
function LockScreenForm({ onLock }: { onLock: (password: string) => void }) {
  const { t } = useTranslation()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  // vben focuses the field once the modal has finished opening.
  useEffect(() => {
    const frame = requestAnimationFrame(() => inputRef.current?.focus())
    return () => cancelAnimationFrame(frame)
  }, [])

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!password) {
      // vben's `min(1)` rule reuses the field placeholder as the error copy.
      setError(t('common.lockScreen.placeholder'))
      inputRef.current?.focus()
      return
    }
    onLock(password)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className='mb-10 flex w-full flex-col items-center px-10'
    >
      <div className='w-full'>
        <div className='ml-2 flex w-full flex-col items-center'>
          <Avatar className='size-20'>
            <AvatarImage src={user.avatar} alt={user.name} />
            <AvatarFallback>SN</AvatarFallback>
          </Avatar>
          <div className='my-6 flex items-center font-medium text-foreground'>
            {user.name}
          </div>
        </div>
        <Label className='w-full'>
          <span className='sr-only'>{t('common.lockScreen.password')}</span>
          <PasswordInput
            ref={inputRef}
            className='w-full'
            value={password}
            aria-invalid={!!error}
            placeholder={t('common.lockScreen.placeholder')}
            onChange={(event) => {
              setPassword(event.target.value)
              setError('')
            }}
          />
        </Label>
        {error && <p className='mt-1 text-xs text-destructive'>{error}</p>}
        {/* vben's form control keeps a 12px bottom margin below `mt-1`. */}
        <Button type='submit' className='mt-5 w-full'>
          {t('common.lockScreen.screenButton')}
        </Button>
      </div>
    </form>
  )
}

/**
 * Password dialog used to lock the screen. Shared by the header button and the
 * global `Alt + L` shortcut.
 *
 * Mirrors vben's `LockScreenModal`: a 520px modal at `10vh` with a left aligned
 * title, no visible description, and the form rule showing the placeholder as
 * the inline error when submitted empty.
 */
export function LockScreenDialog({
  open,
  onOpenChange,
}: LockScreenDialogProps) {
  const { t } = useTranslation()
  const lock = useLockScreenStore((state) => state.lock)
  const guardEscape = useGlobalEscapeGuard()

  const handleOpenChange = (
    nextOpen: boolean,
    details?: PopupChangeDetails
  ) => {
    if (!nextOpen && guardEscape(details)) return
    onOpenChange(nextOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className='top-[10vh]! max-w-[calc(100%-2rem)] translate-y-0! gap-0 p-0 sm:max-w-[32.5rem]!'
        closeClassName='inset-e-4 top-3'
      >
        <DialogHeader className='border-b px-5 py-4'>
          <DialogTitle className='text-left'>
            {t('common.lockScreen.title')}
          </DialogTitle>
          {/* vben renders a visually hidden description so the dialog stays
              accessible without the extra subtitle. */}
          <DialogDescription className='sr-only'>
            {t('common.lockScreen.description')}
          </DialogDescription>
        </DialogHeader>
        <div className='p-3'>
          <LockScreenForm
            onLock={(value) => {
              lock(value)
              handleOpenChange(false)
            }}
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function LockScreenButton() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        variant='ghost'
        size='icon'
        className='rounded-full'
        aria-label={t('common.lockScreen.title')}
        onClick={() => setOpen(true)}
      >
        <LockKeyhole className='size-[1.2rem]' />
      </Button>
      <LockScreenDialog open={open} onOpenChange={setOpen} />
    </>
  )
}

export function LockScreen({ onBackToLogin }: { onBackToLogin?: () => void }) {
  const { t, i18n } = useTranslation()
  const locked = useLockScreenStore((state) => state.locked)
  const password = useLockScreenStore((state) => state.password)
  const unlock = useLockScreenStore((state) => state.unlock)
  const { auth } = useAuthStore()

  const [showUnlockForm, setShowUnlockForm] = useState(false)
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    if (!locked) return

    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [locked])

  useEffect(() => {
    if (!locked) return

    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = originalOverflow
    }
  }, [locked])

  if (!locked) return null

  const locale = i18n.resolvedLanguage === 'zh' ? 'zh-CN' : 'en-US'
  // vben's lock screen uses a 24-hour clock (`HH:mm`) with an English
  // `AM`/`PM` meridiem (`useDateFormat(now, 'A')`).
  const timeParts = new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const meridiem = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    hour12: true,
  })
    .formatToParts(now)
    .find((part) => part.type === 'dayPeriod')?.value
  const partOf = (type: Intl.DateTimeFormatPartTypes) =>
    timeParts.find((part) => part.type === type)?.value ?? ''
  const hour = partOf('hour')
  const minute = partOf('minute')
  // vben formats the date as `YYYY-MM-DD dddd`.
  const dateParts = new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const datePartOf = (type: Intl.DateTimeFormatPartTypes) =>
    dateParts.find((part) => part.type === type)?.value ?? ''
  const weekday = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
  }).format(now)
  const date = `${datePartOf('year')}-${datePartOf('month')}-${datePartOf('day')} ${weekday}`

  const resetUnlockForm = () => {
    setShowUnlockForm(false)
    setInput('')
    setError('')
  }

  const handleUnlock = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!input) {
      setError(t('common.lockScreen.passwordTip'))
      return
    }
    if (input === password) {
      resetUnlockForm()
      unlock()
      return
    }

    // vben keeps the typed value and only flags the field as invalid.
    setError(t('common.lockScreen.errorPasswordTip'))
  }

  const handleBackToLogin = () => {
    resetUnlockForm()
    unlock()
    auth.reset()
    onBackToLogin?.()
  }

  return (
    <div className='fixed inset-0 z-[2000] flex size-full flex-col bg-background'>
      {showUnlockForm ? (
        <div className='flex size-full items-center justify-center'>
          <form
            onSubmit={handleUnlock}
            className='mb-10 flex w-[90%] max-w-75 flex-col items-center px-4'
          >
            <Avatar className='enter-x mb-6 size-20'>
              <AvatarImage src={user.avatar} alt={user.name} />
              <AvatarFallback>SN</AvatarFallback>
            </Avatar>
            <div className='enter-x mb-2 w-full'>
              <PasswordInput
                autoFocus
                value={input}
                className='w-full'
                aria-invalid={!!error}
                placeholder={t('common.lockScreen.placeholder')}
                onChange={(event) => {
                  setInput(event.target.value)
                  setError('')
                }}
              />
            </div>
            {error && (
              <p className='enter-x mb-1 w-full text-xs text-destructive'>
                {error}
              </p>
            )}
            <Button type='submit' className='enter-x w-full'>
              {t('common.lockScreen.entry')}
            </Button>
            <Button
              type='button'
              variant='ghost'
              className='enter-x my-2 w-full'
              onClick={handleBackToLogin}
            >
              {t('common.lockScreen.backToLogin')}
            </Button>
            <Button
              type='button'
              variant='ghost'
              className='enter-x w-full'
              onClick={() => {
                setShowUnlockForm(false)
                setError('')
              }}
            >
              {t('common.actions.goBack')}
            </Button>
          </form>
        </div>
      ) : (
        <>
          <button
            type='button'
            className='group absolute top-6 left-1/2 z-[2001] flex -translate-x-1/2 cursor-pointer flex-col items-center text-xl font-semibold text-foreground/80 hover:text-foreground'
            onClick={() => setShowUnlockForm(true)}
          >
            <LockKeyhole className='size-5 transition-all duration-300 group-hover:scale-125' />
            <span>{t('common.lockScreen.unlock')}</span>
          </button>
          <div className='flex size-full items-center justify-center'>
            <div className='flex w-full justify-center gap-4 px-4 sm:gap-6 md:gap-8'>
              <div className='relative flex h-35 w-35 items-center justify-center rounded-xl bg-accent text-[36px] sm:h-40 sm:w-40 sm:text-[42px] md:h-50 md:w-50 md:text-[72px]'>
                <span className='absolute top-3 left-3 text-xs font-semibold sm:text-sm md:text-xl'>
                  {meridiem}
                </span>
                {hour}
              </div>
              <div className='flex h-35 w-35 items-center justify-center rounded-xl bg-accent text-[36px] sm:h-40 sm:w-40 sm:text-[42px] md:h-50 md:w-50 md:text-[72px]'>
                {minute}
              </div>
            </div>
          </div>
        </>
      )}

      <div className='enter-y absolute bottom-5 w-full text-center text-xl md:text-2xl xl:text-xl 2xl:text-3xl'>
        {showUnlockForm && (
          <div className='enter-x mb-2 text-2xl md:text-3xl'>
            {hour}:{minute}
            <span className='ml-2 text-base md:text-lg'>{meridiem}</span>
          </div>
        )}
        <div className='text-xl md:text-3xl'>{date}</div>
      </div>
    </div>
  )
}
