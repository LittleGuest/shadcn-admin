import { type SVGProps } from 'react'
import { Radio as RadioPrimitive } from '@base-ui/react/radio'
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group'
import { LANGUAGE_MAP, default as useLocale } from '@/locales/use-locale'
import { CircleCheck, RotateCcw, Settings } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { IconDir } from '@/assets/custom/icon-dir'
import { IconLayoutCompact } from '@/assets/custom/icon-layout-compact'
import { IconLayoutDefault } from '@/assets/custom/icon-layout-default'
import { IconLayoutFull } from '@/assets/custom/icon-layout-full'
import { IconSidebarFloating } from '@/assets/custom/icon-sidebar-floating'
import { IconSidebarInset } from '@/assets/custom/icon-sidebar-inset'
import { IconSidebarSidebar } from '@/assets/custom/icon-sidebar-sidebar'
import { IconThemeDark } from '@/assets/custom/icon-theme-dark'
import { IconThemeLight } from '@/assets/custom/icon-theme-light'
import { IconThemeSystem } from '@/assets/custom/icon-theme-system'
import { cn } from '@/lib/utils'
import { useDirection } from '@/context/direction-provider'
import { type Collapsible, useLayout } from '@/context/layout-provider'
import { useTheme } from '@/context/theme-provider'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useSidebar } from './ui/sidebar'

export function ConfigDrawer() {
  const { setOpen } = useSidebar()
  const { resetDir } = useDirection()
  const { resetTheme } = useTheme()
  const { resetLayout } = useLayout()
  const { resetLocale } = useLocale()
  const { t } = useTranslation()

  const handleReset = () => {
    setOpen(true)
    resetDir()
    resetTheme()
    resetLayout()
    resetLocale()
  }

  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            size='icon'
            variant='ghost'
            aria-label={t('common.actions.openThemeSettings')}
            className='rounded-full'
          />
        }
      >
        <Settings aria-hidden='true' />
      </SheetTrigger>
      <SheetContent className='flex flex-col'>
        <SheetHeader className='pb-0 text-start'>
          <SheetTitle>{t('common.settings.title')}</SheetTitle>
          <SheetDescription>
            {t('common.settings.description')}
          </SheetDescription>
        </SheetHeader>
        <div className='space-y-6 overflow-y-auto px-4'>
          <ThemeConfig />
          <SidebarConfig />
          <LayoutConfig />
          <DirConfig />
          <LanguageConfig />
        </div>
        <SheetFooter className='gap-2'>
          <Button
            variant='destructive'
            onClick={handleReset}
            aria-label={t('common.settings.resetAllAria')}
          >
            {t('common.settings.resetAll')}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function SectionTitle({
  title,
  showReset = false,
  onReset,
  resetAriaLabel,
  className,
}: {
  title: string
  showReset?: boolean
  onReset?: () => void
  /** Shown on the small per-section reset (RotateCcw) for accessibility and tests. */
  resetAriaLabel?: string
  className?: string
}) {
  return (
    <div
      className={cn(
        'mb-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground',
        className
      )}
    >
      {title}
      {showReset && onReset && (
        <Button
          type='button'
          size='icon'
          variant='secondary'
          className='size-4 rounded-full'
          onClick={onReset}
          aria-label={resetAriaLabel}
        >
          <RotateCcw className='size-3' />
        </Button>
      )}
    </div>
  )
}

function RadioGroupItem({
  item,
  isTheme = false,
}: {
  item: {
    value: string
    label: string
    icon: (props: SVGProps<SVGSVGElement>) => React.ReactElement
  }
  isTheme?: boolean
}) {
  const { t } = useTranslation()
  return (
    <RadioPrimitive.Root
      value={item.value}
      className={cn('group outline-none', 'transition duration-200 ease-in')}
      aria-label={`${t('common.actions.select')} ${item.label.toLowerCase()}`}
      aria-describedby={`${item.value}-description`}
    >
      <div
        className={cn(
          'relative rounded-[6px] ring-[1px] ring-border',
          'group-data-checked:shadow-2xl group-data-checked:ring-primary',
          'group-focus-visible:ring-2'
        )}
        role='img'
        aria-hidden='false'
        aria-label={`${item.label} option preview`}
      >
        <CircleCheck
          className={cn(
            'size-6 fill-primary stroke-white',
            'group-data-unchecked:hidden',
            'absolute top-0 right-0 translate-x-1/2 -translate-y-1/2'
          )}
          aria-hidden='true'
        />
        <item.icon
          className={cn(
            !isTheme &&
              'fill-primary stroke-primary group-data-unchecked:fill-muted-foreground group-data-unchecked:stroke-muted-foreground'
          )}
          aria-hidden='true'
        />
      </div>
      <div
        className='mt-1 text-xs'
        id={`${item.value}-description`}
        aria-live='polite'
      >
        {item.label}
      </div>
    </RadioPrimitive.Root>
  )
}

function ThemeConfig() {
  const { defaultTheme, theme, setTheme } = useTheme()
  const { t } = useTranslation()
  return (
    <div>
      <SectionTitle
        title={t('common.theme.title')}
        showReset={theme !== defaultTheme}
        onReset={() => setTheme(defaultTheme)}
        resetAriaLabel={t('common.settings.themeResetAria')}
      />
      <RadioGroupPrimitive
        value={theme}
        onValueChange={setTheme}
        className='grid w-full max-w-md grid-cols-3 gap-4'
        aria-label={t('common.settings.themeRadioAria')}
        aria-describedby='theme-description'
      >
        {[
          {
            value: 'system',
            label: t('common.theme.system'),
            icon: IconThemeSystem,
          },
          {
            value: 'light',
            label: t('common.theme.light'),
            icon: IconThemeLight,
          },
          {
            value: 'dark',
            label: t('common.theme.dark'),
            icon: IconThemeDark,
          },
        ].map((item) => (
          <RadioGroupItem key={item.value} item={item} isTheme />
        ))}
      </RadioGroupPrimitive>
      <div id='theme-description' className='sr-only'>
        {t('common.theme.description')}
      </div>
    </div>
  )
}

function SidebarConfig() {
  const { defaultVariant, variant, setVariant } = useLayout()
  const { t } = useTranslation()
  return (
    <div className='max-md:hidden'>
      <SectionTitle
        title={t('common.settings.sidebar.title')}
        showReset={defaultVariant !== variant}
        onReset={() => setVariant(defaultVariant)}
        resetAriaLabel={t('common.settings.sidebar.resetAria')}
      />
      <RadioGroupPrimitive
        value={variant}
        onValueChange={setVariant}
        className='grid w-full max-w-md grid-cols-3 gap-4'
        aria-label={t('common.settings.sidebar.radioAria')}
        aria-describedby='sidebar-description'
      >
        {[
          {
            value: 'inset',
            label: t('common.settings.sidebar.inset'),
            icon: IconSidebarInset,
          },
          {
            value: 'floating',
            label: t('common.settings.sidebar.floating'),
            icon: IconSidebarFloating,
          },
          {
            value: 'sidebar',
            label: t('common.settings.sidebar.sidebar'),
            icon: IconSidebarSidebar,
          },
        ].map((item) => (
          <RadioGroupItem key={item.value} item={item} />
        ))}
      </RadioGroupPrimitive>
      <div id='sidebar-description' className='sr-only'>
        {t('common.settings.sidebar.description')}
      </div>
    </div>
  )
}

function LayoutConfig() {
  const { open, setOpen } = useSidebar()
  const { defaultCollapsible, collapsible, setCollapsible } = useLayout()
  const { t } = useTranslation()

  const radioState = open ? 'default' : collapsible

  return (
    <div className='max-md:hidden'>
      <SectionTitle
        title={t('common.settings.layout.title')}
        showReset={radioState !== 'default'}
        onReset={() => {
          setOpen(true)
          setCollapsible(defaultCollapsible)
        }}
        resetAriaLabel={t('common.settings.layout.resetAria')}
      />
      <RadioGroupPrimitive
        value={radioState}
        onValueChange={(v) => {
          if (v === 'default') {
            setOpen(true)
            return
          }
          setOpen(false)
          setCollapsible(v as Collapsible)
        }}
        className='grid w-full max-w-md grid-cols-3 gap-4'
        aria-label={t('common.settings.layout.radioAria')}
        aria-describedby='layout-description'
      >
        {[
          {
            value: 'default',
            label: t('common.settings.layout.default'),
            icon: IconLayoutDefault,
          },
          {
            value: 'icon',
            label: t('common.settings.layout.compact'),
            icon: IconLayoutCompact,
          },
          {
            value: 'offcanvas',
            label: t('common.settings.layout.full'),
            icon: IconLayoutFull,
          },
        ].map((item) => (
          <RadioGroupItem key={item.value} item={item} />
        ))}
      </RadioGroupPrimitive>
      <div id='layout-description' className='sr-only'>
        {t('common.settings.layout.description')}
      </div>
    </div>
  )
}

function DirConfig() {
  const { defaultDir, dir, setDir } = useDirection()
  const { t } = useTranslation()
  return (
    <div>
      <SectionTitle
        title={t('common.settings.direction.title')}
        showReset={defaultDir !== dir}
        onReset={() => setDir(defaultDir)}
        resetAriaLabel={t('common.settings.direction.resetAria')}
      />
      <RadioGroupPrimitive
        value={dir}
        onValueChange={setDir}
        className='grid w-full max-w-md grid-cols-3 gap-4'
        aria-label={t('common.settings.direction.radioAria')}
        aria-describedby='direction-description'
      >
        {[
          {
            value: 'ltr',
            label: t('common.settings.direction.ltr'),
            icon: (props: SVGProps<SVGSVGElement>) => (
              <IconDir dir='ltr' {...props} />
            ),
          },
          {
            value: 'rtl',
            label: t('common.settings.direction.rtl'),
            icon: (props: SVGProps<SVGSVGElement>) => (
              <IconDir dir='rtl' {...props} />
            ),
          },
        ].map((item) => (
          <RadioGroupItem key={item.value} item={item} />
        ))}
      </RadioGroupPrimitive>
      <div id='direction-description' className='sr-only'>
        {t('common.settings.direction.description')}
      </div>
    </div>
  )
}

function LanguageConfig() {
  const { defaultLocale, locale, setLocale, resetLocale } = useLocale()
  const { t } = useTranslation()
  return (
    <div>
      <SectionTitle
        title={t('common.language.title')}
        showReset={defaultLocale !== locale}
        onReset={resetLocale}
        resetAriaLabel={t('common.language.resetAria')}
      />
      <RadioGroupPrimitive
        value={locale}
        onValueChange={setLocale}
        className='grid w-full max-w-md grid-cols-3 gap-4'
        aria-label={t('common.language.radioAria')}
        aria-describedby='language-description'
      >
        {[
          {
            value: 'zh' as const,
            label: LANGUAGE_MAP.zh.label,
            icon: () => (
              <span className='flex size-full items-center justify-center text-2xl font-semibold'>
                中
              </span>
            ),
          },
          {
            value: 'en' as const,
            label: LANGUAGE_MAP.en.label,
            icon: () => (
              <span className='flex size-full items-center justify-center text-2xl font-semibold'>
                EN
              </span>
            ),
          },
        ].map((item) => (
          <RadioGroupItem key={item.value} item={item} />
        ))}
      </RadioGroupPrimitive>
      <div id='language-description' className='sr-only'>
        {t('common.language.description')}
      </div>
    </div>
  )
}
