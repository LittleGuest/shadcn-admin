import { Link, useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { AuthLayout } from '../auth-layout'
import { UserAuthForm } from './components/user-auth-form'

export function SignIn() {
  const { redirect } = useSearch({ from: '/(auth)/sign-in' })
  const { t } = useTranslation()

  return (
    <AuthLayout>
      <Card className='max-w-sm gap-4'>
        <CardHeader>
          <CardTitle className='text-lg tracking-tight'>
            {t('auth.signIn.title')}
          </CardTitle>
          <CardDescription>
            {t('auth.signIn.description')} <br className='max-sm:hidden' />{' '}
            {t('auth.signIn.noAccount')}{' '}
            <Link
              to='/sign-up'
              className='text-nowrap underline underline-offset-4 hover:text-primary'
            >
              {t('common.actions.signUp')}
            </Link>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className='mb-3 text-xs leading-relaxed text-muted-foreground'>
            {t('auth.signIn.demoAccounts')}
          </p>
          <UserAuthForm redirectTo={redirect} />
        </CardContent>
        <CardFooter>
          <p className='px-8 text-center text-sm text-muted-foreground'>
            {t('auth.legal.bySigningIn')}{' '}
            <a
              href='/terms'
              className='underline underline-offset-4 hover:text-primary'
            >
              {t('auth.legal.terms')}
            </a>{' '}
            {t('auth.legal.and')}{' '}
            <a
              href='/privacy'
              className='underline underline-offset-4 hover:text-primary'
            >
              {t('auth.legal.privacy')}
            </a>
            {t('auth.legal.period')}
          </p>
        </CardFooter>
      </Card>
    </AuthLayout>
  )
}
