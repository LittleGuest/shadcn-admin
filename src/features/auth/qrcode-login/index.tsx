import { useEffect, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { toDataURL } from 'qrcode'
import { Loader2, RefreshCw, ScanFace } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { authApi } from '@/lib/api/auth'
import { ApiError } from '@/lib/api/client'
import { useAuthStore } from '@/stores/auth-store'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { AuthLayout } from '../auth-layout'

const POLL_INTERVAL = 2000

export function QrcodeLogin() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { auth } = useAuthStore()
  const [qrCode, setQrCode] = useState('')
  const [status, setStatus] = useState<'pending' | 'confirmed' | 'expired' | 'error'>(
    'pending'
  )
  const {
    data: ticket,
    isPending: isLoading,
    refetch,
  } = useQuery({
    queryKey: ['qr-login-ticket'],
    queryFn: authApi.createQrCode,
    staleTime: Number.POSITIVE_INFINITY,
  })

  useEffect(() => {
    let active = true
    if (!ticket) return

    toDataURL(ticket.url, { errorCorrectionLevel: 'H', margin: 4 })
      .then((url) => {
        if (active) setQrCode(url)
      })
      .catch(() => {
        if (active) setQrCode('')
      })

    return () => {
      active = false
    }
  }, [ticket])

  useEffect(() => {
    if (!ticket || status !== 'pending') return
    let active = true

    const timer = window.setInterval(async () => {
      try {
        const result = await authApi.pollQrCode(ticket.id)
        if (!active) return
        if (result.status === 'expired') {
          setStatus('expired')
          setQrCode('')
          return
        }
        if (result.status === 'confirmed' && result.token && result.user) {
          auth.setUser(result.user)
          auth.setAccessToken(result.token)
          setStatus('confirmed')
          window.clearInterval(timer)
          toast.success(t('auth.qrcodeLogin.title'))
          navigate({ to: '/' })
        }
      } catch {
      }
    }, POLL_INTERVAL)

    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [ticket, status, auth, navigate, t])

  async function handleConfirm() {
    if (!ticket) return
    try {
      await authApi.confirmQrCode(ticket.id)
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : t('common.toast.error')
      )
    }
  }

  return (
    <AuthLayout>
      <Card className='max-w-sm gap-4'>
        <CardHeader>
          <CardTitle className='text-lg tracking-tight'>
            {t('auth.qrcodeLogin.title')}
          </CardTitle>
          <CardDescription>{t('auth.qrcodeLogin.description')}</CardDescription>
        </CardHeader>
        <CardContent className='flex flex-col items-center'>
          {isLoading && <Loader2 className='size-10 animate-spin text-muted-foreground' />}
          {!isLoading && status === 'expired' && (
            <p className='py-10 text-center text-sm text-muted-foreground'>
              {t('auth.qrcodeLogin.expired')}
            </p>
          )}
          {!isLoading && status !== 'expired' && qrCode && (
            <img src={qrCode} alt='qrcode' className='w-1/2' />
          )}
          <p className='mt-4 text-center text-sm text-muted-foreground'>
            {status === 'pending'
              ? t('auth.qrcodeLogin.pending')
              : t('auth.qrcodeLogin.prompt')}
          </p>
        </CardContent>
        <CardFooter className='flex flex-col gap-2'>
          {status === 'expired' && (
            <Button
              className='w-full'
              onClick={() => {
                setStatus('pending')
                void refetch()
              }}
            >
              <RefreshCw /> {t('auth.qrcodeLogin.refresh')}
            </Button>
          )}
          {status === 'pending' && auth.accessToken && (
            <Button variant='secondary' className='w-full' onClick={handleConfirm}>
              <ScanFace /> {t('auth.qrcodeLogin.confirm')}
            </Button>
          )}
          <Button
            variant='outline'
            className='w-full'
            onClick={() => navigate({ to: '/sign-in' })}
          >
            {t('auth.qrcodeLogin.back')}
          </Button>
        </CardFooter>
      </Card>
    </AuthLayout>
  )
}
