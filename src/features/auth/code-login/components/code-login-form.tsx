import { useEffect, useMemo, useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import type { TFunction } from 'i18next'
import { Loader2, LogIn } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth-store'
import { sleep, cn } from '@/lib/utils'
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

/** Length of the SMS verification code, matching vben's `CODE_LENGTH`. */
const CODE_LENGTH = 6
/** Seconds before the "send code" button can be used again. */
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

/**
 * Mobile + SMS code sign-in form, ported from vben's `CodeLogin` page.
 * Mirrors `user-auth-form` for the mock authentication flow.
 */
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

  // Tick the resend countdown down to zero.
  useEffect(() => {
    if (countdown <= 0) return
    const timer = setTimeout(() => setCountdown((current) => current - 1), 1000)
    return () => clearTimeout(timer)
  }, [countdown])

  async function handleSendCode() {
    const valid = await form.trigger('mobile')
    if (!valid) return

    setCountdown(RESEND_SECONDS)
    toast.success(
      t('auth.codeLogin.codeSent', { mobile: form.getValues('mobile') })
    )
  }

  function onSubmit(data: CodeLoginFormValues) {
    setIsLoading(true)

    toast.promise(sleep(1000), {
      loading: t('auth.codeLogin.loading'),
      success: () => {
        setIsLoading(false)

        // Mock successful authentication; the backend contract is unchanged.
        const mockUser = {
          accountNo: 'ACC001',
          email: `${data.mobile}@phone.local`,
          role: ['user'],
          exp: Date.now() + 24 * 60 * 60 * 1000, // 24 hours from now
        }

        auth.setUser(mockUser)
        auth.setAccessToken('mock-access-token')

        navigate({ to: redirectTo || '/', replace: true })

        return t('auth.codeLogin.success', { mobile: data.mobile })
      },
      error: t('common.toast.error'),
    })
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
