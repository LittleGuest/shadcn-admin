import { Link } from '@tanstack/react-router'
import { ShieldCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAccess } from '@/hooks/use-access'
import { useNavGroups } from '@/hooks/use-nav-groups'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { AccessControl } from '@/components/access-control'
import { Page } from '@/components/layout/page'

const CODE_BUTTONS = [
  { key: 'invite', code: 'AC_100010' },
  { key: 'add', code: 'AC_100020' },
  { key: 'export', code: 'AC_100100' },
] as const

/**
 * Access-control demo, mirroring vben's `views/demos/access`: the page shows
 * the signed-in roles and codes, a code-gated toolbar, a role-gated block and
 * the effect of `app.accessMode` on the menu.
 */
export function AccessDemo() {
  const { t } = useTranslation()
  const { accessMode, codes, roles, toggleAccessMode } = useAccess()
  const groups = useNavGroups()
  const itemCount = groups.reduce(
    (total, group) =>
      total +
      group.items.reduce(
        (count, item) =>
          count + 1 + ('items' in item ? (item.items?.length ?? 0) : 0),
        0
      ),
    0
  )

  const nextMode = accessMode === 'frontend' ? 'mixed' : 'frontend'

  return (
    <Page
      title={t('demos.access.title')}
      description={t('demos.access.description')}
    >
      <div className='grid gap-4 md:grid-cols-2'>
        <Card>
          <CardHeader>
            <CardTitle>{t('demos.access.identity.title')}</CardTitle>
            <CardDescription>
              {t('demos.access.identity.description')}
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-4 text-sm'>
            <div className='flex flex-wrap items-center gap-2'>
              <span className='text-muted-foreground'>
                {t('demos.access.identity.roles')}
              </span>
              {roles.map((role) => (
                <Badge key={role} variant='secondary'>
                  {role}
                </Badge>
              ))}
            </div>
            <div className='flex flex-wrap items-center gap-2'>
              <span className='text-muted-foreground'>
                {t('demos.access.identity.codes')}
              </span>
              {codes.map((code) => (
                <Badge key={code} variant='outline'>
                  {code}
                </Badge>
              ))}
            </div>
            <div className='flex items-center justify-between gap-3 rounded-md border p-3'>
              <div>
                <div className='font-medium'>
                  {t('demos.access.identity.mode')}
                </div>
                <div className='text-muted-foreground'>
                  {accessMode === 'frontend'
                    ? t('common.settings.accessMode.frontend')
                    : t('common.settings.accessMode.mixed')}
                </div>
              </div>
              <Button variant='outline' onClick={toggleAccessMode}>
                {t('demos.access.identity.toggle', {
                  mode:
                    nextMode === 'frontend'
                      ? t('common.settings.accessMode.frontend')
                      : t('common.settings.accessMode.mixed'),
                })}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('demos.access.buttons.title')}</CardTitle>
            <CardDescription>
              {t('demos.access.buttons.description')}
            </CardDescription>
          </CardHeader>
          <CardContent className='flex flex-wrap gap-2'>
            {CODE_BUTTONS.map(({ key, code }) => (
              <AccessControl
                key={code}
                type='code'
                codes={[code]}
                fallback={
                  <Button variant='outline' disabled>
                    {t('demos.access.buttons.denied', {
                      label: t(`demos.access.buttons.${key}`),
                      code,
                    })}
                  </Button>
                }
              >
                <Button variant='outline'>
                  {t(`demos.access.buttons.${key}`)}
                </Button>
              </AccessControl>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('demos.access.roles.title')}</CardTitle>
            <CardDescription>
              {t('demos.access.roles.description')}
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-2 text-sm'>
            <AccessControl
              type='role'
              codes={['super', 'admin']}
              fallback={
                <p className='text-muted-foreground'>
                  {t('demos.access.roles.denied')}
                </p>
              }
            >
              <p>{t('demos.access.roles.allowed')}</p>
            </AccessControl>
            <AccessControl
              type='role'
              codes={['super']}
              fallback={
                <p className='text-muted-foreground'>
                  {t('demos.access.roles.superDenied')}
                </p>
              }
            >
              <p className='flex items-center gap-2'>
                <ShieldCheck className='size-4' />
                {t('demos.access.roles.superOnly')}
              </p>
            </AccessControl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('demos.access.meta.title')}</CardTitle>
            <CardDescription>
              {t('demos.access.meta.description')}
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-3 text-sm'>
            <p className='text-muted-foreground'>
              {t('demos.access.meta.maxNumOfOpenTab')}
            </p>
            <div className='flex flex-wrap gap-2'>
              {[1, 2, 3, 4, 5].map((detail) => (
                <Button
                  key={detail}
                  variant='outline'
                  size='sm'
                  render={<Link to='/demos/access' search={{ detail }} />}
                >
                  {t('demos.access.meta.openTab', { detail })}
                </Button>
              ))}
            </div>
            <p className='text-muted-foreground'>
              {t('demos.access.meta.others')}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('demos.access.menu.title')}</CardTitle>
            <CardDescription>
              {t('demos.access.menu.description')}
            </CardDescription>
          </CardHeader>
          <CardContent className='text-sm text-muted-foreground'>
            {t('demos.access.menu.count', { count: itemCount })}
          </CardContent>
        </Card>
      </div>
    </Page>
  )
}
