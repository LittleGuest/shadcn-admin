import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { profileApi, type ProfileData } from '@/lib/api/profile'
import { SettingSwitchList } from './components/setting-form'

type NotificationField = 'accountPassword' | 'systemMessage' | 'todoTask'

export function NotificationSetting({ profile }: { profile?: ProfileData }) {
  const { t } = useTranslation()
  const [values, setValues] = useState<Record<NotificationField, boolean>>(() => ({
    accountPassword: profile?.notificationSettings?.accountPassword !== false,
    systemMessage: profile?.notificationSettings?.systemMessage !== false,
    todoTask: profile?.notificationSettings?.todoTask !== false,
  }))

  const items = [
    {
      fieldName: 'accountPassword',
      label: t('profile.notice.accountPassword'),
      description: t('profile.notice.accountPasswordDesc'),
      value: values.accountPassword,
    },
    {
      fieldName: 'systemMessage',
      label: t('profile.notice.systemMessage'),
      description: t('profile.notice.systemMessageDesc'),
      value: values.systemMessage,
    },
    {
      fieldName: 'todoTask',
      label: t('profile.notice.todoTask'),
      description: t('profile.notice.todoTaskDesc'),
      value: values.todoTask,
    },
  ]

  return (
    <SettingSwitchList
      items={items}
      onChange={(fieldName, value) => {
        setValues((previous) => ({
          ...previous,
          [fieldName]: value,
        }))
        void profileApi
          .updateSettings({ notificationSettings: { [fieldName]: value } })
          .catch(() => toast.error(t('common.toast.error')))
      }}
    />
  )
}
