import { Link } from '@tanstack/react-router'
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
import { CodeLoginForm } from './components/code-login-form'

/**
 * Mobile verification-code sign-in page, ported from vben's `CodeLogin` view
 * (`views/_core/authentication/code-login.vue`).
 */
export function CodeLogin() {
  const { t } = useTranslation()

  return (
    <AuthLayout>
      <Card className='max-w-sm gap-4'>
        <CardHeader>
          <CardTitle className='text-lg tracking-tight'>
            {t('auth.codeLogin.title')}
          </CardTitle>
          <CardDescription>{t('auth.codeLogin.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <CodeLoginForm />
        </CardContent>
        <CardFooter>
          <p className='px-8 text-center text-sm text-muted-foreground'>
            <Link
              to='/sign-in'
              className='underline underline-offset-4 hover:text-primary'
            >
              {t('auth.codeLogin.backToSignIn')}
            </Link>
          </p>
        </CardFooter>
      </Card>
    </AuthLayout>
  )
}
