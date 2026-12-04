import { MailPlus, UserPlus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { AccessControl } from '@/components/access-control'
import { useUsers } from './users-provider'

/**
 * Toolbar of the users page. The buttons are gated by permission codes
 * (vben's `AccessControl`) instead of roles: both `super` and `admin` may open
 * the page, but the mock code sets differ, so the toolbar differs too.
 */
export function UsersPrimaryButtons() {
  const { setOpen } = useUsers()
  const { t } = useTranslation()
  return (
    <div className='flex gap-2'>
      <AccessControl type='code' codes={['AC_100010']}>
        <Button
          variant='outline'
          className='space-x-1'
          onClick={() => setOpen('invite')}
        >
          <span>{t('users.actions.invite')}</span> <MailPlus size={18} />
        </Button>
      </AccessControl>
      <AccessControl type='code' codes={['AC_100020']}>
        <Button className='space-x-1' onClick={() => setOpen('add')}>
          <span>{t('users.actions.add')}</span> <UserPlus size={18} />
        </Button>
      </AccessControl>
    </div>
  )
}
