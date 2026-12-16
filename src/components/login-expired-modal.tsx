import { useState } from 'react'
import { Loader2, LogIn } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useAppPreferenceStore } from '@/stores/app-preference-store'
import { useAuthStore } from '@/stores/auth-store'
import { authApi } from '@/lib/api/auth'
import { ApiError } from '@/lib/api/client'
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
import { useSessionUser } from '@/hooks/use-session-user'
import { PasswordInput } from '@/components/password-input'

export function LoginExpiredModal({
  onBackToLogin,
}: {
  onBackToLogin?: () => void
}) {
  const { t } = useTranslation()
  const sessionExpired = useAuthStore((state) => state.auth.sessionExpired)
  const mode = useAppPreferenceStore((state) => state.loginExpiredMode)
  const auth = useAuthStore((state) => state.auth)
  const user = useSessionUser()

  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const email = auth.user?.email ?? ''

  if (mode !== 'modal') return null

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!password || loading) return

    setLoading(true)
    try {
      const session = await authApi.login(email, password)
      auth.setUser(session.user)
      auth.setAccessToken(session.token)
      setPassword('')
      toast.success(t('common.loginExpired.success'))
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : t('common.toast.error')
      )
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
      onOpenChange={(_open, details) => details?.cancel?.()}
    >
      <DialogContent
        showCloseButton={false}
        className='gap-0 p-0 text-center sm:max-w-[37.5rem]'
      >
        <div className='px-10 py-6'>
          <Avatar className='mx-auto mb-6 size-20'>
            <AvatarImage
              src={user.avatar}
              alt={user.name}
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
