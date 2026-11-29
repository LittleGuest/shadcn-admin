import { useEffect, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { toDataURL } from 'qrcode'
import { useTranslation } from 'react-i18next'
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

/** Address encoded in the QR code, matching vben's `AuthenticationQrCodeLogin`. */
const QR_CODE_VALUE = 'https://vben.vvbin.cn'

/**
 * QR code sign-in page, ported from vben's `QrCodeLogin` view
 * (`views/_core/authentication/qrcode-login.vue`).
 */
export function QrcodeLogin() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [qrCode, setQrCode] = useState('')

  useEffect(() => {
    let active = true

    toDataURL(QR_CODE_VALUE, {
      errorCorrectionLevel: 'H',
      margin: 4,
    })
      .then((url) => {
        if (active) setQrCode(url)
      })
      .catch(() => {
        if (active) setQrCode('')
      })

    return () => {
      active = false
    }
  }, [])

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
          {qrCode && <img src={qrCode} alt='qrcode' className='w-1/2' />}
          <p className='mt-4 text-center text-sm text-muted-foreground'>
            {t('auth.qrcodeLogin.prompt')}
          </p>
        </CardContent>
        <CardFooter>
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
