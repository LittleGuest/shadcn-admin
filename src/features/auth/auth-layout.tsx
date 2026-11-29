import { useTranslation } from 'react-i18next'
import { Logo } from '@/assets/logo'
import { useAppPreferenceStore } from '@/stores/app-preference-store'
import { cn } from '@/lib/utils'
import { Copyright } from '@/components/layout/copyright'
import slogan from './assets/slogan.svg'
import { AuthToolbar } from './components/auth-toolbar'

type AuthLayoutProps = {
  children: React.ReactNode
}

/**
 * Authentication page layout, ported from vben's `AuthPageLayout`.
 * Supports the `panel-left`, `panel-center` and `panel-right` panel positions
 * stored in `app.authPageLayout`.
 */
export function AuthLayout({ children }: AuthLayoutProps) {
  const { t } = useTranslation()
  const authPageLayout = useAppPreferenceStore((state) => state.authPageLayout)

  const panelLeft = authPageLayout === 'panel-left'
  const panelCenter = authPageLayout === 'panel-center'

  const appName = t('auth.brand')

  const formPanel = (
    <div
      className={cn(
        'relative flex flex-col items-center justify-center bg-background px-6 py-10',
        'lg:flex-initial lg:px-8',
        panelCenter ? 'w-full' : 'min-h-full w-2/5 flex-1'
      )}
    >
      <div className='mt-6 flex w-full items-center justify-center sm:mx-auto md:max-w-md'>
        {children}
      </div>
      <div className='absolute right-0 bottom-3 left-0 flex justify-center text-center text-xs text-muted-foreground'>
        <Copyright />
      </div>
    </div>
  )

  const sloganPanel = (
    <div className='relative hidden w-0 flex-1 lg:block'>
      <div className='absolute inset-0 size-full bg-muted dark:bg-[#070709]'>
        <div className='login-background absolute top-0 left-0 size-full' />
        <div
          key={authPageLayout}
          className={cn(
            'mr-20 flex h-full flex-col items-center justify-center',
            panelLeft ? 'enter-x' : '-enter-x'
          )}
        >
          <img
            src={slogan}
            alt={appName}
            className='h-64 w-2/5 animate-float'
          />
          <div className='mt-6 font-sans text-foreground lg:text-2xl'>
            {t('auth.pageTitle')}
          </div>
          <div className='mt-2 dark:text-muted-foreground'>
            {t('auth.pageDesc')}
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className='flex min-h-svh flex-1 overflow-x-hidden select-none'>
      <AuthToolbar />
      <div className='absolute top-0 left-0 z-10 flex flex-1'>
        <div className='mt-4 ml-4 flex flex-1 items-center text-foreground lg:text-foreground'>
          <Logo className='me-2 size-10' />
          <p className='m-0 text-xl font-medium'>{appName}</p>
        </div>
      </div>

      {panelCenter ? (
        <div className='relative flex w-full items-center justify-center'>
          <div className='login-background absolute inset-0 size-full' />
          <div className='relative w-full rounded-3xl pb-20 shadow-float shadow-primary/5 md:w-2/3 md:bg-background lg:w-1/2 xl:w-[36%]'>
            {formPanel}
          </div>
        </div>
      ) : (
        <>
          {panelLeft ? formPanel : sloganPanel}
          {panelLeft ? sloganPanel : formPanel}
        </>
      )}
    </div>
  )
}
