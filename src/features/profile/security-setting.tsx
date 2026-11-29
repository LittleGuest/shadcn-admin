import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SettingSwitchList } from './components/setting-form'

type SecurityField =
  | 'accountPassword'
  | 'securityPhone'
  | 'securityQuestion'
  | 'securityEmail'
  | 'securityMfa'

export function SecuritySetting() {
  const { t } = useTranslation()
  const [values, setValues] = useState<Record<SecurityField, boolean>>({
    accountPassword: true,
    securityPhone: true,
    securityQuestion: true,
    securityEmail: true,
    securityMfa: false,
  })

  const items = [
    {
      fieldName: 'accountPassword',
      label: t('profile.security.accountPassword'),
      description: t('profile.security.accountPasswordDesc'),
      value: values.accountPassword,
    },
    {
      fieldName: 'securityPhone',
      label: t('profile.security.phone'),
      description: t('profile.security.phoneDesc'),
      value: values.securityPhone,
    },
    {
      fieldName: 'securityQuestion',
      label: t('profile.security.question'),
      description: t('profile.security.questionDesc'),
      value: values.securityQuestion,
    },
    {
      fieldName: 'securityEmail',
      label: t('profile.security.email'),
      description: t('profile.security.emailDesc'),
      value: values.securityEmail,
    },
    {
      fieldName: 'securityMfa',
      label: t('profile.security.mfa'),
      description: t('profile.security.mfaDesc'),
      value: values.securityMfa,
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
