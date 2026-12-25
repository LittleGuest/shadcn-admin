import { useEffect, useMemo } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import type { TFunction } from 'i18next'
import { Check, ChevronsUpDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { profileApi } from '@/lib/api/profile'
import { queryClient } from '@/lib/query-client'
import { showSubmittedData } from '@/lib/show-submitted-data'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { DatePicker } from '@/components/date-picker'

const languages = [
  { label: 'English', value: 'en' },
  { label: 'العربية', value: 'ar' },
  { label: 'French', value: 'fr' },
  { label: 'German', value: 'de' },
  { label: 'Spanish', value: 'es' },
  { label: 'Portuguese', value: 'pt' },
  { label: 'Russian', value: 'ru' },
  { label: 'Japanese', value: 'ja' },
  { label: 'Korean', value: 'ko' },
  { label: 'Chinese', value: 'zh' },
] as const

const createAccountFormSchema = (t: TFunction) =>
  z.object({
    name: z
      .string()
      .min(1, t('settings.account.nameRequired'))
      .min(2, t('settings.account.nameMin'))
      .max(30, t('settings.account.nameMax')),
    dob: z.date(t('settings.account.dobRequired')),
    language: z.string(t('settings.account.languageRequired')),
  })

type AccountFormValues = z.infer<ReturnType<typeof createAccountFormSchema>>

const defaultValues: Partial<AccountFormValues> = {
  name: '',
}

export function AccountForm() {
  const { t } = useTranslation()
  const accountFormSchema = useMemo(() => createAccountFormSchema(t), [t])
  const form = useForm<AccountFormValues>({
    resolver: zodResolver(accountFormSchema),
    defaultValues,
  })
  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: profileApi.get,
  })

  useEffect(() => {
    if (!profile) return
    form.reset({
      name: profile.realName,
      dob: profile.appSettings.dob
        ? new Date(profile.appSettings.dob as string)
        : undefined,
      language: (profile.appSettings.language as string) ?? '',
    })
  }, [profile, form])

  function onSubmit(data: AccountFormValues) {
    showSubmittedData(data)
    void profileApi
      .update({ realName: data.name })
      .then(() =>
        profileApi.updateSettings({
          appSettings: {
            dob: data.dob.toISOString(),
            language: data.language,
          },
        })
      )
      .then(() => queryClient.invalidateQueries({ queryKey: ['profile'] }))
      .catch(() => toast.error(t('common.toast.error')))
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-8'>
        <FormField
          control={form.control}
          name='name'
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('settings.account.name')}</FormLabel>
              <FormControl>
                <Input
                  placeholder={t('settings.account.namePlaceholder')}
                  {...field}
                />
              </FormControl>
              <FormDescription>
                {t('settings.account.nameHint')}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='dob'
          render={({ field }) => (
            <FormItem className='flex flex-col'>
              <FormLabel>{t('settings.account.dob')}</FormLabel>
              <DatePicker selected={field.value} onSelect={field.onChange} />
              <FormDescription>{t('settings.account.dobHint')}</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='language'
          render={({ field }) => (
            <FormItem className='flex flex-col'>
              <FormLabel>{t('settings.account.language')}</FormLabel>
              <Popover>
                <PopoverTrigger
                  render={
                    <FormControl>
                      <Button
                        variant='outline'
                        role='combobox'
                        className={cn(
                          'w-50 justify-between',
                          !field.value && 'text-muted-foreground'
                        )}
                      >
                        {field.value
                          ? languages.find(
                              (language) => language.value === field.value
                            )?.label
                          : t('settings.account.languagePlaceholder')}
                        <ChevronsUpDown className='ms-2 h-4 w-4 shrink-0 opacity-50' />
                      </Button>
                    </FormControl>
                  }
                />
                <PopoverContent className='w-50 p-0'>
                  <Command>
                    <CommandInput
                      placeholder={t('settings.account.languageSearch')}
                    />
                    <CommandEmpty>
                      {t('settings.account.languageEmpty')}
                    </CommandEmpty>
                    <CommandGroup>
                      <CommandList>
                        {languages.map((language) => (
                          <CommandItem
                            value={language.label}
                            key={language.value}
                            onSelect={() => {
                              form.setValue('language', language.value)
                            }}
                          >
                            <Check
                              className={cn(
                                'size-4',
                                language.value === field.value
                                  ? 'opacity-100'
                                  : 'opacity-0'
                              )}
                            />
                            {language.label}
                          </CommandItem>
                        ))}
                      </CommandList>
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>
              <FormDescription>
                {t('settings.account.languageHint')}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type='submit'>{t('settings.account.submit')}</Button>
      </form>
    </Form>
  )
}
