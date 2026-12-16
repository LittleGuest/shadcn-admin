import { useEffect, useMemo } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { profileApi } from '@/lib/api/profile'
import { queryClient } from '@/lib/query-client'
import { showSubmittedData } from '@/lib/show-submitted-data'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Switch } from '@/components/ui/switch'

const createNotificationsFormSchema = (t: TFunction) =>
  z.object({
    type: z.enum(['all', 'mentions', 'none'], {
      error: (iss) =>
        iss.input === undefined
          ? t('settings.notifications.typeRequired')
          : undefined,
    }),
    mobile: z.boolean().default(false).optional(),
    communication_emails: z.boolean().default(false).optional(),
    social_emails: z.boolean().default(false).optional(),
    marketing_emails: z.boolean().default(false).optional(),
    security_emails: z.boolean(),
  })

type NotificationsFormValues = z.infer<
  ReturnType<typeof createNotificationsFormSchema>
>

const defaultValues: Partial<NotificationsFormValues> = {
  communication_emails: false,
  marketing_emails: false,
  social_emails: true,
  security_emails: true,
}

export function NotificationsForm() {
  const { t } = useTranslation()
  const notificationsFormSchema = useMemo(
    () => createNotificationsFormSchema(t),
    [t]
  )
  const form = useForm<NotificationsFormValues>({
    resolver: zodResolver(notificationsFormSchema),
    defaultValues,
  })
  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: profileApi.get,
  })

  useEffect(() => {
    if (!profile) return
    const settings = profile.notificationSettings
    form.reset({
      type:
        typeof settings.type === 'string'
          ? (settings.type as NotificationsFormValues['type'])
          : 'all',
      mobile: settings.mobile === true,
      communication_emails: settings.communication_emails === true,
      social_emails: settings.social_emails !== false,
      marketing_emails: settings.marketing_emails === true,
      security_emails: settings.security_emails !== false,
    })
  }, [profile, form])

  function onSubmit(data: NotificationsFormValues) {
    showSubmittedData(data)
    void profileApi
      .updateSettings({
        notificationSettings: {
          type: data.type,
          mobile: data.mobile ?? false,
          communication_emails: data.communication_emails ?? false,
          social_emails: data.social_emails ?? false,
          marketing_emails: data.marketing_emails ?? false,
          security_emails: data.security_emails,
        },
      })
      .then(() => queryClient.invalidateQueries({ queryKey: ['profile'] }))
      .catch(() => toast.error(t('common.toast.error')))
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className='space-y-8'
      >
        <FormField
          control={form.control}
          name='type'
          render={({ field }) => (
            <FormItem className='relative space-y-3'>
              <FormLabel>{t('settings.notifications.notifyAbout')}</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className='flex flex-col gap-2'
                >
                  <FormItem className='flex items-center'>
                    <FormControl>
                      <RadioGroupItem value='all' />
                    </FormControl>
                    <FormLabel className='font-normal'>
                      {t('settings.notifications.allMessages')}
                    </FormLabel>
                  </FormItem>
                  <FormItem className='flex items-center'>
                    <FormControl>
                      <RadioGroupItem value='mentions' />
                    </FormControl>
                    <FormLabel className='font-normal'>
                      {t('settings.notifications.mentions')}
                    </FormLabel>
                  </FormItem>
                  <FormItem className='flex items-center'>
                    <FormControl>
                      <RadioGroupItem value='none' />
                    </FormControl>
                    <FormLabel className='font-normal'>
                      {t('settings.notifications.nothing')}
                    </FormLabel>
                  </FormItem>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className='relative'>
          <h3 className='mb-4 text-lg font-medium'>
            {t('settings.notifications.emailTitle')}
          </h3>
          <div className='space-y-4'>
            <FormField
              control={form.control}
              name='communication_emails'
              render={({ field }) => (
                <FormItem className='flex flex-row items-center justify-between rounded-lg border p-4'>
                  <div className='space-y-0.5'>
                    <FormLabel className='text-base'>
                      {t('settings.notifications.communication')}
                    </FormLabel>
                    <FormDescription>
                      {t('settings.notifications.communicationHint')}
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='marketing_emails'
              render={({ field }) => (
                <FormItem className='flex flex-row items-center justify-between rounded-lg border p-4'>
                  <div className='space-y-0.5'>
                    <FormLabel className='text-base'>
                      {t('settings.notifications.marketing')}
                    </FormLabel>
                    <FormDescription>
                      {t('settings.notifications.marketingHint')}
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='social_emails'
              render={({ field }) => (
                <FormItem className='flex flex-row items-center justify-between rounded-lg border p-4'>
                  <div className='space-y-0.5'>
                    <FormLabel className='text-base'>
                      {t('settings.notifications.social')}
                    </FormLabel>
                    <FormDescription>
                      {t('settings.notifications.socialHint')}
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='security_emails'
              render={({ field }) => (
                <FormItem className='flex flex-row items-center justify-between rounded-lg border p-4'>
                  <div className='space-y-0.5'>
                    <FormLabel className='text-base'>
                      {t('settings.notifications.security')}
                    </FormLabel>
                    <FormDescription>
                      {t('settings.notifications.securityHint')}
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled
                      aria-readonly
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        </div>
        <FormField
          control={form.control}
          name='mobile'
          render={({ field }) => (
            <FormItem className='relative flex flex-row items-start'>
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <div className='space-y-1 leading-none'>
                <FormLabel>{t('settings.notifications.mobile')}</FormLabel>
                <FormDescription>
                  {t('settings.notifications.mobileHint')}{' '}
                  <Link
                    to='/settings'
                    className='underline decoration-dashed underline-offset-4 hover:decoration-solid'
                  >
                    {t('settings.notifications.mobileSettings')}
                  </Link>{' '}
                  {t('settings.notifications.mobileHintSuffix')}
                </FormDescription>
              </div>
            </FormItem>
          )}
        />
        <Button type='submit'>{t('settings.notifications.submit')}</Button>
      </form>
    </Form>
  )
}
