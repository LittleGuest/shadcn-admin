import {
  Check,
  InspectionPanel,
  Palette,
  PanelLeft,
  PanelRight,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  type AuthPageLayout,
  useAppPreferenceStore,
} from '@/stores/app-preference-store'
import { THEME_COLOR_PRESETS } from '@/lib/theme-colors'
import { cn } from '@/lib/utils'
import { useTheme } from '@/context/theme-provider'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { LanguageSwitch } from '@/components/language-switch'
import { ThemeSwitch } from '@/components/theme-switch'

/** vben only shows the first 7 built-in presets in the auth toolbar. */
const AUTH_COLOR_PRESETS = THEME_COLOR_PRESETS.slice(0, 7)

const AUTH_LAYOUTS: Array<{
  value: AuthPageLayout
  label: string
  icon: typeof PanelLeft
}> = [
  { value: 'panel-left', label: 'alignLeft', icon: PanelLeft },
  { value: 'panel-center', label: 'center', icon: InspectionPanel },
  { value: 'panel-right', label: 'alignRight', icon: PanelRight },
]

/**
 * Authentication page toolbar, ported from vben's `AuthenticationToolbar`:
 * color presets, panel position, language and theme switches.
 */
export function AuthToolbar() {
  const { t } = useTranslation()
  const { primaryColor, setPrimaryColor } = useTheme()
  const authPageLayout = useAppPreferenceStore((state) => state.authPageLayout)
  const setAuthPageLayout = useAppPreferenceStore(
    (state) => state.setAuthPageLayout
  )

  const currentLayout =
    AUTH_LAYOUTS.find((layout) => layout.value === authPageLayout) ??
    AUTH_LAYOUTS[2]
  const LayoutIcon = currentLayout.icon

  return (
    <div className='absolute top-4 right-2 z-10 flex items-center rounded-3xl bg-accent px-3 py-1'>
      <div className='hidden items-center md:flex'>
        <div className='group relative flex items-center overflow-hidden'>
          <div className='flex w-0 overflow-hidden transition-all duration-500 ease-out group-hover:w-60'>
            {AUTH_COLOR_PRESETS.map((preset) => (
              <Button
                key={preset.type}
                variant='ghost'
                size='icon'
                className='shrink-0'
                aria-label={t('common.settings.themeColor.selectAria', {
                  color: t(`common.settings.themeColor.presets.${preset.type}`),
                })}
                onClick={() => setPrimaryColor(preset.type)}
              >
                <span
                  className='flex size-5 items-center justify-center rounded-full transition-transform hover:scale-110'
                  style={{ backgroundColor: preset.swatch }}
                >
                  {primaryColor === preset.type && (
                    <Check className='size-3.5 text-white' aria-hidden='true' />
                  )}
                </span>
              </Button>
            ))}
          </div>
          <Button
            variant='ghost'
            size='icon'
            aria-label={t('common.settings.themeColor.radioAria')}
          >
            <Palette className='size-4 text-primary' aria-hidden='true' />
          </Button>
        </div>

        <DropdownMenu modal={false}>
          <DropdownMenuTrigger
            render={
              <Button
                variant='ghost'
                size='icon'
                aria-label={t('auth.layout.title')}
              />
            }
          >
            <LayoutIcon className='size-4' aria-hidden='true' />
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end'>
            {AUTH_LAYOUTS.map((layout) => {
              const Icon = layout.icon
              return (
                <DropdownMenuItem
                  key={layout.value}
                  onClick={() => setAuthPageLayout(layout.value)}
                >
                  <Icon className='size-4' aria-hidden='true' />
                  {t(`auth.layout.${layout.label}`)}
                  <Check
                    size={14}
                    className={cn(
                      'ms-auto',
                      authPageLayout !== layout.value && 'hidden'
                    )}
                  />
                </DropdownMenuItem>
              )
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <LanguageSwitch />
      <ThemeSwitch />
    </div>
  )
}
