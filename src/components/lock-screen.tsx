import { useEffect, useState } from 'react'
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
 * Password dialog used to lock the screen. Shared by the header button and the
 * global `Alt + L` shortcut.
 */
export function LockScreenDialog({
  open,
  onOpenChange,
}: LockScreenDialogProps) {
  const { t } = useTranslation()
  const lock = useLockScreenStore((state) => state.lock)
  const guardEscape = useGlobalEscapeGuard()
  const [password, setPassword] = useState('')

  const handleOpenChange = (
    nextOpen: boolean,
    details?: PopupChangeDetails
  ) => {
    if (!nextOpen && guardEscape(details)) return
    if (!nextOpen) setPassword('')
    onOpenChange(nextOpen)
  }

  const handleLock = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!password) return
    lock(password)
    handleOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='sm:max-w-sm'>
        <DialogHeader className='items-center text-center'>
          <DialogTitle>{t('common.lockScreen.title')}</DialogTitle>
          <DialogDescription>
            {t('common.lockScreen.description')}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleLock} className='flex flex-col items-center'>
          <Avatar className='size-20'>
            <AvatarImage src={user.avatar} alt={user.name} />
            <AvatarFallback>SN</AvatarFallback>
          </Avatar>
          <div className='my-6 text-sm font-medium text-foreground'>
            {user.name}
          </div>
          <Label className='w-full'>
            <span className='sr-only'>{t('common.lockScreen.password')}</span>
            <PasswordInput
              autoFocus
              value={password}
              placeholder={t('common.lockScreen.placeholder')}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Label>
          <Button type='submit' className='mt-2 w-full'>
            {t('common.lockScreen.screenButton')}
          </Button>
        </form>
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
  const timeParts = new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).formatToParts(now)
  const partOf = (type: Intl.DateTimeFormatPartTypes) =>
    timeParts.find((part) => part.type === type)?.value ?? ''
  const hour = partOf('hour')
  const minute = partOf('minute')
  const dayPeriod = partOf('dayPeriod')
  const date = now.toLocaleDateString(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'long',
  })

  const resetUnlockForm = () => {
    setShowUnlockForm(false)
    setInput('')
    setError('')
  }

  const handleUnlock = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (input === password) {
      resetUnlockForm()
      unlock()
      return
    }

    setInput('')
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
            <Avatar className='mb-6 size-20'>
              <AvatarImage src={user.avatar} alt={user.name} />
              <AvatarFallback>SN</AvatarFallback>
            </Avatar>
            <PasswordInput
              autoFocus
              value={input}
              placeholder={t('common.lockScreen.placeholder')}
              onChange={(event) => {
                setInput(event.target.value)
                setError('')
              }}
            />
            {error && (
              <p className='mt-2 w-full text-sm text-destructive'>{error}</p>
            )}
            <Button type='submit' className='mt-2 w-full'>
              {t('common.lockScreen.entry')}
            </Button>
            <Button
              type='button'
              variant='ghost'
              className='my-2 w-full'
              onClick={handleBackToLogin}
            >
              {t('common.lockScreen.backToLogin')}
            </Button>
            <Button
              type='button'
              variant='ghost'
              className='w-full'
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
                  {dayPeriod}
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

      <div className='absolute bottom-5 w-full text-center text-xl md:text-2xl xl:text-xl 2xl:text-3xl'>
        <div className='text-xl md:text-3xl'>{date}</div>
      </div>
    </div>
  )
}
