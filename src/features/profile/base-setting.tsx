import { useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { profileApi, type ProfileData } from '@/lib/api/profile'
import { ApiError } from '@/lib/api/client'
import { queryClient } from '@/lib/query-client'
import { showSubmittedData } from '@/lib/show-submitted-data'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Textarea } from '@/components/ui/textarea'
import { sidebarData } from '@/components/layout/data/sidebar-data'
import { FormRow } from './components/setting-form'

type RoleValue = 'super' | 'user' | 'test'

export function BaseSetting({ profile }: { profile?: ProfileData }) {
  const { t } = useTranslation()
  const user = sidebarData.user
  const [realName, setRealName] = useState(profile?.realName ?? user.name)
  const [username, setUsername] = useState(profile?.username ?? user.name)
  const [roles, setRoles] = useState<RoleValue[]>(() =>
    profile
      ? profile.roles.filter((role): role is RoleValue =>
          ['super', 'user', 'test'].includes(role)
        )
      : ['super']
  )
  const [introduction, setIntroduction] = useState(
    profile?.introduction ?? 'I own a computer, and I enjoy building things.'
  )

  const roleOptions: Array<{ value: RoleValue; label: string }> = [
    { value: 'super', label: t('profile.base.roleAdmin') },
    { value: 'user', label: t('profile.base.roleUser') },
    { value: 'test', label: t('profile.base.roleTest') },
  ]

  const toggleRole = (role: RoleValue) => {
    setRoles((previous) =>
      previous.includes(role)
        ? previous.filter((item) => item !== role)
        : [...previous, role]
    )
  }

  return (
    <form
      className='space-y-8'
      onSubmit={(event) => {
        event.preventDefault()
        showSubmittedData({ realName, username, roles, introduction })
        void profileApi
          .update({ realName, username, introduction })
          .then(() => {
            toast.success(t('profile.base.update'))
            return queryClient.invalidateQueries({ queryKey: ['profile'] })
          })
          .catch((error) =>
            toast.error(
              error instanceof ApiError ? error.message : t('common.toast.error')
            )
          )
      }}
    >
      <FormRow label={t('profile.base.name')} htmlFor='profile-name'>
        <Input
          id='profile-name'
          value={realName}
          onChange={(event) => setRealName(event.target.value)}
        />
      </FormRow>
      <FormRow label={t('profile.base.username')} htmlFor='profile-username'>
        <Input
          id='profile-username'
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />
      </FormRow>
      <FormRow label={t('profile.base.roles')}>
        <Popover>
          <PopoverTrigger
            render={
              <button
                type='button'
                aria-label={t('profile.base.roles')}
                className='flex min-h-9 w-full flex-wrap items-center gap-1 rounded-md border border-input bg-transparent px-2 py-1 text-start text-sm shadow-xs transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50'
              />
            }
          >
            {roles.length > 0 ? (
              roles.map((role) => (
                <Badge key={role} variant='secondary'>
                  {roleOptions.find((option) => option.value === role)?.label}
                </Badge>
              ))
            ) : (
              <span className='text-muted-foreground'>
                {t('profile.base.rolesPlaceholder')}
              </span>
            )}
            <ChevronDown className='ms-auto size-4 shrink-0 opacity-50' />
          </PopoverTrigger>
          <PopoverContent align='start' className='w-56 p-1'>
            {roleOptions.map((option) => {
              const selected = roles.includes(option.value)
              return (
                <button
                  key={option.value}
                  type='button'
                  role='option'
                  aria-selected={selected}
                  onClick={() => toggleRole(option.value)}
                  className={cn(
                    'flex w-full items-center justify-between rounded-sm px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground',
                    selected && 'font-medium'
                  )}
                >
                  {option.label}
                  {selected && <Check className='size-4' />}
                </button>
              )
            })}
          </PopoverContent>
        </Popover>
      </FormRow>
      <FormRow
        label={t('profile.base.introduction')}
        htmlFor='profile-introduction'
      >
        <Textarea
          id='profile-introduction'
          value={introduction}
          placeholder={t('profile.base.introductionPlaceholder')}
          onChange={(event) => setIntroduction(event.target.value)}
        />
      </FormRow>
      <Button type='submit'>{t('profile.base.update')}</Button>
    </form>
  )
}
