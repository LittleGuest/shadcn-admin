import { useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { AuthLayout } from '../auth-layout'
import { UserAuthForm } from './components/user-auth-form'

export function SignIn() {
  const { redirect } = useSearch({ from: '/(auth)/sign-in' })
  const { t } = useTranslation()

  return (
    <AuthLayout>
      <div className='w-full'>
        <div className='mb-7 sm:mx-auto sm:w-full sm:max-w-md'>
          <h2 className='mb-3 text-3xl/9 font-bold tracking-tight text-foreground lg:text-4xl'>
            {t('auth.signIn.welcomeBack')} 👋🏻
          </h2>
          <p className='text-sm text-muted-foreground lg:text-base'>
            {t('auth.signIn.subtitle')}
          </p>
        </div>
        <UserAuthForm redirectTo={redirect} />
      </div>
    </AuthLayout>
  )
}
