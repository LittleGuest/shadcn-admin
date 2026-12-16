import { useEffect, useMemo, useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import type { TFunction } from 'i18next'
import { Loader2, LogIn } from 'lucide-react'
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
import { Input } from '@/components/ui/input'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp'

const CODE_LENGTH = 6
const RESEND_SECONDS = 60

const createFormSchema = (t: TFunction) =>
  z.object({
    mobile: z
      .string()
      .min(1, t('auth.codeLogin.mobileRequired'))
      .regex(/^\d{11}$/, t('auth.codeLogin.mobileInvalid')),
    code: z
      .string()
      .length(
        CODE_LENGTH,
        t('auth.codeLogin.codeRequired', { length: CODE_LENGTH })
      ),
  })

type CodeLoginFormValues = z.infer<ReturnType<typeof createFormSchema>>

type CodeLoginFormProps = React.HTMLAttributes<HTMLFormElement> & {
  redirectTo?: string
}

export function CodeLoginForm({
  className,
  redirectTo,
  ...props
}: CodeLoginFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const navigate = useNavigate()
  const { auth } = useAuthStore()
  const { t } = useTranslation()
  const formSchema = useMemo(() => createFormSchema(t), [t])

  const form = useForm<CodeLoginFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      mobile: '',
      code: '',
    },
  })

  useEffect(() => {
    if (countdown <= 0) return
    const timer = setTimeout(() => setCountdown((current) => current - 1), 1000)
    return () => clearTimeout(timer)
  }, [countdown])

  async function handleSendCode() {
    const valid = await form.trigger('mobile')
    if (!valid) return

    try {
      const result = await authApi.sendSmsCode(form.getValues('mobile'))
      setCountdown(RESEND_SECONDS)
      toast.success(
        t('auth.codeLogin.codeSent', { mobile: form.getValues('mobile') })
      )
      if (result.devCode) {
        toast.info(t('auth.codeLogin.devCode', { code: result.devCode }))
      }
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : t('common.toast.error')
      )
    }
  }

  async function onSubmit(data: CodeLoginFormValues) {
    setIsLoading(true)
    try {
      const session = await authApi.codeLogin(data.mobile, data.code)
      auth.setUser(session.user)
      auth.setAccessToken(session.token)
      toast.success(t('auth.codeLogin.success', { mobile: data.mobile }))
      navigate({ to: redirectTo || '/', replace: true })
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
        className={cn('grid gap-3', className)}
        {...props}
      >
        <FormField
          control={form.control}
          name='mobile'
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('auth.codeLogin.mobile')}</FormLabel>
              <FormControl>
                <Input
                  type='tel'
                  inputMode='numeric'
                  maxLength={11}
                  placeholder={t('auth.codeLogin.mobilePlaceholder')}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='code'
          render={({ field }) => (
            <FormItem>
              <div className='flex items-center justify-between'>
                <FormLabel>{t('auth.codeLogin.code')}</FormLabel>
                <Button
                  type='button'
                  variant='link'
                  size='sm'
                  className='h-auto p-0 text-sm font-medium text-muted-foreground'
                  disabled={countdown > 0}
                  onClick={handleSendCode}
                >
                  {countdown > 0
                    ? t('auth.codeLogin.resendCode', { seconds: countdown })
                    : t('auth.codeLogin.sendCode')}
                </Button>
              </div>
              <FormControl>
                <InputOTP
                  maxLength={CODE_LENGTH}
                  {...field}
                  containerClassName='justify-between sm:[&>[data-slot="input-otp-group"]>div]:w-12'
                >
                  <InputOTPGroup>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                    <InputOTPSlot index={4} />
                    <InputOTPSlot index={5} />
                  </InputOTPGroup>
                </InputOTP>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type='submit' className='mt-2' disabled={isLoading}>
          {isLoading ? <Loader2 className='animate-spin' /> : <LogIn />}
          {t('auth.codeLogin.submit')}
        </Button>
      </form>
    </Form>
  )
}
