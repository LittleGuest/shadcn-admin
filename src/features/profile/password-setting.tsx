import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { profileApi } from '@/lib/api/profile'
import { ApiError } from '@/lib/api/client'
import { Button } from '@/components/ui/button'
import { PasswordInput } from '@/components/password-input'
import { FormRow } from './components/setting-form'

type PasswordField = 'oldPassword' | 'newPassword' | 'confirmPassword'

export function PasswordSetting() {
  const { t } = useTranslation()
  const [values, setValues] = useState<Record<PasswordField, string>>({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState<Partial<Record<PasswordField, string>>>(
    {}
  )

  const setValue = (field: PasswordField, value: string) => {
    setValues((previous) => ({ ...previous, [field]: value }))
    setErrors((previous) => ({ ...previous, [field]: undefined }))
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextErrors: Partial<Record<PasswordField, string>> = {}
    if (!values.oldPassword.trim()) {
      nextErrors.oldPassword = t('profile.password.required')
    }
    if (!values.newPassword.trim()) {
      nextErrors.newPassword = t('profile.password.required')
    }
    if (!values.confirmPassword.trim()) {
      nextErrors.confirmPassword = t('profile.password.required')
    } else if (values.confirmPassword !== values.newPassword) {
      nextErrors.confirmPassword = t('profile.password.mismatch')
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    toast.success(t('profile.password.success'))
    setValues({ oldPassword: '', newPassword: '', confirmPassword: '' })
    void profileApi
      .changePassword(values.oldPassword, values.newPassword)
      .catch((error) =>
        toast.error(
          error instanceof ApiError ? error.message : t('common.toast.error')
        )
      )
  }

  const fields: Array<{
    field: PasswordField
    label: string
    placeholder: string
  }> = [
    {
      field: 'oldPassword',
      label: t('profile.password.old'),
      placeholder: t('profile.password.oldPlaceholder'),
    },
    {
      field: 'newPassword',
      label: t('profile.password.new'),
      placeholder: t('profile.password.newPlaceholder'),
    },
    {
      field: 'confirmPassword',
      label: t('profile.password.confirm'),
      placeholder: t('profile.password.confirmPlaceholder'),
    },
  ]

  return (
    <form onSubmit={handleSubmit} className='w-full space-y-8 lg:w-1/3'>
      {fields.map(({ field, label, placeholder }) => (
        <FormRow key={field} label={label} htmlFor={`profile-${field}`}>
          <PasswordInput
            id={`profile-${field}`}
            value={values[field]}
            placeholder={placeholder}
            aria-label={label}
            aria-invalid={!!errors[field]}
            onChange={(event) => setValue(field, event.target.value)}
          />
          {errors[field] && (
            <p className='mt-1.5 text-xs text-destructive'>{errors[field]}</p>
          )}
        </FormRow>
      ))}
      <Button type='submit'>{t('profile.password.update')}</Button>
    </form>
  )
}
