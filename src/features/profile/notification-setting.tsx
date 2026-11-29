import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SettingSwitchList } from './components/setting-form'

type NotificationField = 'accountPassword' | 'systemMessage' | 'todoTask'

export function NotificationSetting() {
  const { t } = useTranslation()
  const [values, setValues] = useState<Record<NotificationField, boolean>>({
    accountPassword: true,
    systemMessage: true,
    todoTask: true,
  })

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
      onChange={(fieldName, value) =>
        setValues((previous) => ({
          ...previous,
          [fieldName]: value,
        }))
      }
    />
  )
}
