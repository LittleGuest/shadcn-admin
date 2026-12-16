import { useEffect, useMemo, useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { authApi } from '@/lib/api/auth'
import { ApiError } from '@/lib/api/client'
import { useAuthStore } from '@/stores/auth-store'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator,
} from '@/components/ui/input-otp'

const createFormSchema = (t: TFunction) =>
  z.object({
    otp: z
      .string()
      .min(6, t('auth.otp.codeRequired'))
      .max(6, t('auth.otp.codeRequired')),
  })

type OtpFormValues = z.infer<ReturnType<typeof createFormSchema>>

type OtpFormProps = React.HTMLAttributes<HTMLFormElement>

export function OtpForm({ className, ...props }: OtpFormProps) {
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const { auth } = useAuthStore()
  const { t } = useTranslation()
  const email = sessionStorage.getItem('otp_email')
  const formSchema = useMemo(() => createFormSchema(t), [t])

  const form = useForm<OtpFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { otp: '' },
  })

  // eslint-disable-next-line react-hooks/incompatible-library
  const otp = form.watch('otp')

  useEffect(() => {
    const devCode = sessionStorage.getItem('otp_dev_code')
    if (devCode) {
      toast.info(t('auth.otp.devCode', { code: devCode }))
    }
  }, [t])

  async function onSubmit(data: OtpFormValues) {
    if (!email) {
      toast.error(t('auth.otp.emailMissing'))
      navigate({ to: '/forgot-password' })
      return
    }
    setIsLoading(true)
    try {
      const session = await authApi.verifyOtp(email, data.otp)
      auth.setUser(session.user)
      auth.setAccessToken(session.token)
      sessionStorage.removeItem('otp_email')
      sessionStorage.removeItem('otp_dev_code')
      toast.success(t('auth.otp.success'))
      navigate({ to: '/' })
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : t('common.toast.error')
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className={cn('grid gap-2', className)}
        {...props}
      >
        <FormField
          control={form.control}
          name='otp'
          render={({ field }) => (
            <FormItem>
              <FormLabel className='sr-only'>{t('auth.otp.label')}</FormLabel>
              <FormControl>
                <InputOTP
                  maxLength={6}
                  {...field}
                  containerClassName='justify-between sm:[&>[data-slot="input-otp-group"]>div]:w-12'
                >
                  <InputOTPGroup>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                  </InputOTPGroup>
                  <InputOTPSeparator />
                  <InputOTPGroup>
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                  </InputOTPGroup>
                  <InputOTPSeparator />
                  <InputOTPGroup>
                    <InputOTPSlot index={4} />
                    <InputOTPSlot index={5} />
                  </InputOTPGroup>
                </InputOTP>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type='submit'
          className='mt-2'
          disabled={otp.length < 6 || isLoading}
        >
          {t('auth.otp.submit')}
        </Button>
      </form>
    </Form>
  )
}
