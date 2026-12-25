import { useMemo, useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from '@tanstack/react-router'
import type { TFunction } from 'i18next'
import { Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import {
  IconGithub,
  IconGoogle,
  IconQq,
  IconWechat,
} from '@/assets/brand-icons'
import { useAuthStore } from '@/stores/auth-store'
import { authApi } from '@/lib/api/auth'
import { ApiError } from '@/lib/api/client'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { PasswordInput } from '@/components/password-input'

const REMEMBER_ME_KEY = `REMEMBER_ME_USERNAME_${location.hostname}`

const DEMO_PASSWORD = '12345678'

const demoAccounts = [
  { value: 'super', label: 'Super', email: 'super@example.com' },
  { value: 'admin', label: 'Admin', email: 'admin@example.com' },
  { value: 'user', label: 'User', email: 'user@example.com' },
] as const

type DemoAccount = (typeof demoAccounts)[number]['value']

const thirdPartyProviders = [
  { key: 'wechatLogin', icon: IconWechat },
  { key: 'qqLogin', icon: IconQq },
  { key: 'githubLogin', icon: IconGithub },
  { key: 'googleLogin', icon: IconGoogle },
] as const

function getRememberedEmail() {
  try {
    return localStorage.getItem(REMEMBER_ME_KEY) ?? ''
  } catch {
    return ''
  }
}

function storeRememberedEmail(email: string) {
  try {
    if (email) {
      localStorage.setItem(REMEMBER_ME_KEY, email)
    } else {
      localStorage.removeItem(REMEMBER_ME_KEY)
    }
  } catch {
    // Ignore storage failures (e.g. private browsing)
  }
}

const createFormSchema = (t: TFunction) =>
  z.object({
    email: z.email({
      error: (iss) =>
        iss.input === '' ? t('auth.signIn.emailRequired') : undefined,
    }),
    password: z
      .string()
      .min(1, t('auth.signIn.passwordRequired'))
      .min(7, t('auth.signIn.passwordMin')),
  })

type UserAuthFormValues = z.infer<ReturnType<typeof createFormSchema>>

interface UserAuthFormProps extends React.HTMLAttributes<HTMLFormElement> {
  redirectTo?: string
}

export function UserAuthForm({
  className,
  redirectTo,
  ...props
}: UserAuthFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const { auth } = useAuthStore()
  const { t } = useTranslation()
  const formSchema = useMemo(() => createFormSchema(t), [t])
  const rememberedEmail = useMemo(() => getRememberedEmail(), [])
  const initialEmail = rememberedEmail || demoAccounts[0].email
  const [rememberMe, setRememberMe] = useState(Boolean(rememberedEmail))
  const [selectedAccount, setSelectedAccount] = useState<DemoAccount | null>(
    () =>
      demoAccounts.find((account) => account.email === initialEmail)?.value ??
      null
  )

  const form = useForm<UserAuthFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: initialEmail,
      password: DEMO_PASSWORD,
    },
  })

  function handleAccountChange(value: string | null) {
    const account = demoAccounts.find((item) => item.value === value)
    if (!account) return
    setSelectedAccount(account.value)
    form.setValue('email', account.email, { shouldValidate: true })
    form.setValue('password', DEMO_PASSWORD, { shouldValidate: true })
  }

  async function onSubmit(data: UserAuthFormValues) {
    setIsLoading(true)
    try {
      const session = await authApi.login(data.email, data.password)
      auth.setUser(session.user)
      auth.setAccessToken(session.token)
      storeRememberedEmail(rememberMe ? data.email : '')
      toast.success(t('auth.signIn.success', { email: data.email }))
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
        className={cn('w-full', className)}
        {...props}
      >
        <div className='grid gap-4'>
          <Select
            items={demoAccounts.map(({ label, value }) => ({ label, value }))}
            value={selectedAccount}
            onValueChange={(value) => handleAccountChange(value)}
          >
            <SelectTrigger
              className='w-full'
              aria-label={t('auth.signIn.selectAccount')}
            >
              <SelectValue placeholder={t('auth.signIn.selectAccount')} />
            </SelectTrigger>
            <SelectContent>
              {demoAccounts.map((account) => (
                <SelectItem key={account.value} value={account.value}>
                  {account.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <FormField
            control={form.control}
            name='email'
            render={({ field }) => (
              <FormItem>
                <FormLabel className='sr-only'>
                  {t('auth.signIn.email')}
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder={t('auth.signIn.emailPlaceholder')}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='password'
            render={({ field }) => (
              <FormItem>
                <FormLabel className='sr-only'>
                  {t('auth.signIn.password')}
                </FormLabel>
                <FormControl>
                  <PasswordInput
                    placeholder={t('auth.signIn.passwordPlaceholder')}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className='my-6 flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <Checkbox
              id='remember-me'
              checked={rememberMe}
              onCheckedChange={(checked) => setRememberMe(Boolean(checked))}
            />
            <Label
              htmlFor='remember-me'
              className='text-sm font-normal text-muted-foreground'
            >
              {t('auth.signIn.rememberMe')}
            </Label>
          </div>
          <Link
            to='/forgot-password'
            className='text-sm font-normal text-primary hover:underline'
          >
            {t('common.actions.forgotPassword')}
          </Link>
        </div>

        <Button type='submit' className='w-full' disabled={isLoading}>
          {isLoading && <Loader2 className='animate-spin' />}
          {t('auth.signIn.submit')}
        </Button>

        <div className='mt-4 mb-2 flex items-center justify-between'>
          <Button
            type='button'
            variant='outline'
            className='w-1/2'
            onClick={() => navigate({ to: '/code-login' })}
          >
            {t('auth.signIn.mobileLogin')}
          </Button>
          <Button
            type='button'
            variant='outline'
            className='ms-4 w-1/2'
            onClick={() => navigate({ to: '/qrcode-login' })}
          >
            {t('auth.signIn.qrcodeLogin')}
          </Button>
        </div>

        <div className='w-full sm:mx-auto md:max-w-md'>
          <div className='mt-4 flex items-center justify-between'>
            <span className='w-[35%] border-b border-input dark:border-gray-600' />
            <span className='text-center text-xs text-muted-foreground uppercase'>
              {t('auth.signIn.thirdPartyLogin')}
            </span>
            <span className='w-[35%] border-b border-input dark:border-gray-600' />
          </div>
          <div className='mt-4 flex flex-wrap justify-center'>
            {thirdPartyProviders.map(({ key, icon: Icon }) => (
              <Tooltip key={key}>
                <TooltipTrigger
                  render={
                    <Button
                      type='button'
                      variant='ghost'
                      size='icon'
                      className='mb-3'
                      aria-label={t(`auth.signIn.${key}`)}
                    />
                  }
                >
                  <Icon className='size-5' />
                </TooltipTrigger>
                <TooltipContent side='top'>
                  {t(`auth.signIn.${key}`)}
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        </div>

        <div className='mt-3 text-center text-sm'>
          {t('auth.signIn.accountTip')}{' '}
          <Link
            to='/sign-up'
            className='text-sm font-normal text-primary hover:underline'
          >
            {t('auth.signIn.createAccount')}
          </Link>
        </div>
      </form>
    </Form>
  )
}
