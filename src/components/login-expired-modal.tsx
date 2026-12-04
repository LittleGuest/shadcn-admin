import { useState } from 'react'
import { Loader2, LogIn } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useAppPreferenceStore } from '@/stores/app-preference-store'
import { useAuthStore } from '@/stores/auth-store'
import { sleep } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { sidebarData } from '@/components/layout/data/sidebar-data'
import { PasswordInput } from '@/components/password-input'

const SESSION_TTL = 24 * 60 * 60 * 1000

/**
 * vben's `AuthenticationLoginExpiredModal`: when the app stays open past the
 * session expiry and `app.loginExpiredMode` is `modal`, the current page is kept
 * and the login form is shown in a dialog instead of navigating away. Signing in
 * again only renews the session — the user stays on the page they were reading.
 */
export function LoginExpiredModal({
  onBackToLogin,
}: {
  /** Sends the user to the sign-in page after signing out of the dead session. */
  onBackToLogin?: () => void
}) {
  const { t } = useTranslation()
  const sessionExpired = useAuthStore((state) => state.auth.sessionExpired)
  const mode = useAppPreferenceStore((state) => state.loginExpiredMode)
  const auth = useAuthStore((state) => state.auth)

  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  // The account that just expired owns the form: the email is prefilled from
  // the session and cannot be swapped for another account from here.
  const email = auth.user?.email ?? ''

  if (mode !== 'modal') return null

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!password || loading) return

    setLoading(true)
    try {
      await sleep(600)
      const user = auth.user
      if (user) auth.setUser({ ...user, exp: Date.now() + SESSION_TTL })
      auth.setAccessToken('mock-access-token')
      setPassword('')
      toast.success(t('common.loginExpired.success'))
    } finally {
      setLoading(false)
    }
  }

  const handleBackToLogin = () => {
    auth.reset()
    onBackToLogin?.()
  }

  return (
    <Dialog
      open={sessionExpired}
      // vben disables the overlay click and `Esc` for this dialog: the session
      // has to be renewed (or signed out) before the user can continue.
      onOpenChange={(_open, details) => details?.cancel?.()}
    >
      <DialogContent
        showCloseButton={false}
        className='gap-0 p-0 text-center sm:max-w-[37.5rem]'
      >
        <div className='px-10 py-6'>
          <Avatar className='mx-auto mb-6 size-20'>
            <AvatarImage
              src={sidebarData.user.avatar}
              alt={sidebarData.user.name}
            />
            <AvatarFallback>SN</AvatarFallback>
          </Avatar>
          <DialogTitle className='text-xl font-semibold'>
            {t('common.loginExpired.title')}
          </DialogTitle>
          <DialogDescription className='mt-2 mb-6 text-sm text-muted-foreground'>
            {t('common.loginExpired.subtitle')}
          </DialogDescription>

          <form onSubmit={handleSubmit} className='grid gap-3 text-left'>
            <div className='grid gap-2'>
              <Label htmlFor='login-expired-email'>
                {t('common.loginExpired.email')}
              </Label>
              <Input id='login-expired-email' value={email} readOnly disabled />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor='login-expired-password'>
                {t('common.loginExpired.password')}
              </Label>
              <PasswordInput
                id='login-expired-password'
                value={password}
                autoFocus
                placeholder={t('common.placeholder.password')}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>
            <Button type='submit' className='mt-2' disabled={loading}>
              {loading ? <Loader2 className='animate-spin' /> : <LogIn />}
              {t('common.loginExpired.submit')}
            </Button>
            <Button
              type='button'
              variant='ghost'
              className='text-muted-foreground'
              onClick={handleBackToLogin}
            >
              {t('common.loginExpired.backToLogin')}
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}
