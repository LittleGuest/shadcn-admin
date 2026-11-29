import { type Locale } from '@/locales/i18n'
import { LANGUAGE_MAP, default as useLocale } from '@/locales/use-locale'
import { Check, Languages } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export function LanguageSwitch() {
  const { t } = useTranslation()
  const { locale, setLocale } = useLocale()

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        render={
          <Button
            variant='ghost'
            size='icon'
            className='scale-95 rounded-full'
          />
        }
      >
        <Languages className='size-[1.2rem]' />
        <span className='sr-only'>{t('common.actions.toggleLanguage')}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        {(Object.entries(LANGUAGE_MAP) as [Locale, { label: string }][]).map(
          ([value, { label }]) => (
            <DropdownMenuItem key={value} onClick={() => setLocale(value)}>
              {label}
              <Check
                size={14}
                className={cn('ms-auto', locale !== value && 'hidden')}
              />
            </DropdownMenuItem>
          )
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
