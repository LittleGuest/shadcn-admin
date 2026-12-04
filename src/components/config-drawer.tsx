import { type SVGProps, useEffect, useState } from 'react'
import { Radio as RadioPrimitive } from '@base-ui/react/radio'
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group'
import { LANGUAGE_MAP, default as useLocale } from '@/locales/use-locale'
import {
  CircleHelp,
  CircleX,
  Copy,
  GripVertical,
  LogOut,
  Minus,
  Pin,
  PinOff,
  Plus,
  RotateCcw,
  Settings,
  UserRoundPen,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { IconContentCompact } from '@/assets/custom/icon-content-compact'
import { IconContentWide } from '@/assets/custom/icon-content-wide'
import { IconLayoutDefault } from '@/assets/custom/icon-layout-default'
import { IconLayoutFullContent } from '@/assets/custom/icon-layout-full-content'
import { IconLayoutHeaderMixed } from '@/assets/custom/icon-layout-header-mixed'
import { IconLayoutHeaderNav } from '@/assets/custom/icon-layout-header-nav'
import { IconLayoutHeaderSidebar } from '@/assets/custom/icon-layout-header-sidebar'
import { IconLayoutMixed } from '@/assets/custom/icon-layout-mixed'
import { IconLayoutSidebarMixed } from '@/assets/custom/icon-layout-sidebar-mixed'
import { IconThemeDark } from '@/assets/custom/icon-theme-dark'
import { IconThemeLight } from '@/assets/custom/icon-theme-light'
import { IconThemeSystem } from '@/assets/custom/icon-theme-system'
import {
  DEFAULT_APP_PREFERENCES,
  useAppPreferenceStore,
} from '@/stores/app-preference-store'
import { useAuthStore } from '@/stores/auth-store'
import {
  DEFAULT_BREADCRUMB_PREFERENCES,
  useBreadcrumbStore,
} from '@/stores/breadcrumb-store'
import { DEFAULT_COPYRIGHT, useCopyrightStore } from '@/stores/copyright-store'
import {
  DEFAULT_HEADER_PREFERENCES,
  useHeaderPreferenceStore,
} from '@/stores/header-preference-store'
import { usePreferencesUiStore } from '@/stores/preferences-ui-store'
import {
  DEFAULT_SHORTCUT_KEYS_PREFERENCES,
  useShortcutKeysStore,
} from '@/stores/shortcut-keys-store'
import { useTabbarPreferenceStore } from '@/stores/tabbar-preference-store'
import {
  DEFAULT_THEME_PREFERENCES,
  useThemePreferenceStore,
} from '@/stores/theme-preference-store'
import {
  getSystemTimezone,
  TIMEZONE_OPTIONS,
  useTimezoneStore,
} from '@/stores/timezone-store'
import {
  DEFAULT_TRANSITION_PREFERENCES,
  useTransitionStore,
} from '@/stores/transition-store'
import { useWatermarkStore } from '@/stores/watermark-store'
import {
  DEFAULT_WIDGET_PREFERENCES,
  type WidgetKey,
  type WidgetPosition,
  useWidgetPreferenceStore,
} from '@/stores/widget-preference-store'
import { generateColorPalette, hslToHex } from '@/lib/color-palette'
import {
  hasAutoActivateChildLayout,
  hasBreadcrumbLayout,
  hasSidebarLayout,
  hasSplitNavLayout,
  hasTwoColumnLayout,
  isFullContentLayout,
  isHeaderNavLayout,
  isMixedNavLayout,
} from '@/lib/layout-presets'
import {
  buildPreferencesSnapshot,
  type PreferenceContextValues,
} from '@/lib/preferences-snapshot'
import {
  DEFAULT_CUSTOM_COLOR,
  DEFAULT_FONT_SIZE,
  FONT_SIZE_MAX,
  FONT_SIZE_MIN,
  RADIUS_OPTIONS,
  THEME_COLOR_PRESETS,
} from '@/lib/theme-colors'
import { cn } from '@/lib/utils'
import {
  type LayoutType,
  SIDEBAR_WIDTH_MAX,
  SIDEBAR_WIDTH_MIN,
  SIDEBAR_WIDTH_STEP,
  useLayout,
} from '@/context/layout-provider'
import { useTheme } from '@/context/theme-provider'
import { useGlobalEscapeGuard } from '@/hooks/use-global-escape-guard'
import { usePreferencesDiff } from '@/hooks/use-preferences-diff'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useSidebar } from './ui/sidebar'

/** Tabs of the preferences drawer, mirroring vben's `preferences-drawer`. */
type PreferencesTab = 'appearance' | 'layout' | 'shortcutKey' | 'general'

type ConfigDrawerProps = {
  /** Extra classes for the trigger button, e.g. to float it on the right edge. */
  triggerClassName?: string
  /** Controlled open state; omit to keep the internal trigger + state. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Hide the header trigger, mirroring vben's `:show-button="false"`. */
  showTrigger?: boolean
}

export function ConfigDrawer({
  triggerClassName,
  open: controlledOpen,
  onOpenChange,
  showTrigger = true,
}: ConfigDrawerProps = {}) {
  const { setOpen } = useSidebar()
  const themeState = useTheme()
  const {
    resetTheme,
    resetPrimaryColor,
    resetRadius,
    resetFontSize,
    resetGrayMode,
    resetWeakMode,
  } = themeState
  const layoutState = useLayout()
  const { resetLayout } = layoutState
  const { resetLocale, locale, defaultLocale } = useLocale()
  const resetWatermark = useWatermarkStore((state) => state.reset)
  const resetCopyright = useCopyrightStore((state) => state.reset)
  const resetTimezone = useTimezoneStore((state) => state.reset)
  const resetTabbar = useTabbarPreferenceStore((state) => state.reset)
  const resetBreadcrumb = useBreadcrumbStore((state) => state.reset)
  const resetHeader = useHeaderPreferenceStore((state) => state.reset)
  const resetTransition = useTransitionStore((state) => state.reset)
  const resetShortcuts = useShortcutKeysStore((state) => state.reset)
  const resetThemePreferences = useThemePreferenceStore((state) => state.reset)
  const resetAppPreferences = useAppPreferenceStore((state) => state.reset)
  const enableCopyPreferences = useAppPreferenceStore(
    (state) => state.enableCopyPreferences
  )
  const enableStickyPreferencesNavigationBar = useAppPreferenceStore(
    (state) => state.enableStickyPreferencesNavigationBar
  )
  const setEnableStickyPreferencesNavigationBar = useAppPreferenceStore(
    (state) => state.setEnableStickyPreferencesNavigationBar
  )
  const resetWidgetPreferences = useWidgetPreferenceStore(
    (state) => state.reset
  )
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState<PreferencesTab>('appearance')
  const [internalOpen, setInternalOpen] = useState(false)
  const isControlledOpen = controlledOpen !== undefined
  const open = isControlledOpen ? controlledOpen : internalOpen
  const setPreferencesOpen = (nextOpen: boolean) => {
    if (isControlledOpen) onOpenChange?.(nextOpen)
    else setInternalOpen(nextOpen)
  }
  // `Alt + P` asks whichever drawer is mounted to open, even when the trigger
  // buttons are hidden by `app.enablePreferences`. Subscribing to the store
  // keeps the update out of the render/effect body.
  useEffect(
    () =>
      usePreferencesUiStore.subscribe((state, previous) => {
        if (state.openRequest !== previous.openRequest) setPreferencesOpen(true)
      }),
    // The subscription only forwards later requests.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )
  const guardEscape = useGlobalEscapeGuard()

  // Current and default preferences, used to mirror vben's diff indicator and
  // to disable the reset / copy actions when nothing has been changed.
  const preferenceContext: PreferenceContextValues = {
    theme: {
      mode: themeState.theme,
      primaryColor: themeState.primaryColor,
      customPrimaryColor: themeState.customPrimaryColor,
      radius: themeState.radius,
      fontSize: themeState.fontSize,
      grayMode: themeState.grayMode,
      weakMode: themeState.weakMode,
    },
    layout: {
      layoutType: layoutState.layoutType,
      collapsible: layoutState.collapsible,
      variant: layoutState.variant,
      contentCompact: layoutState.contentCompact,
      accordion: layoutState.accordion,
      navigationStyle: layoutState.navigationStyle,
      navigationSplit: layoutState.navigationSplit,
      footerEnabled: layoutState.footerEnabled,
      footerFixed: layoutState.footerFixed,
      sidebarEnabled: layoutState.sidebarEnabled,
      sidebarWidth: layoutState.sidebarWidth,
      sidebarDraggable: layoutState.sidebarDraggable,
      sidebarCollapsed: layoutState.sidebarCollapsed,
      sidebarExpandOnHover: layoutState.sidebarExpandOnHover,
      sidebarCollapsedShowTitle: layoutState.sidebarCollapsedShowTitle,
      sidebarCollapsedButton: layoutState.sidebarCollapsedButton,
      sidebarFixedButton: layoutState.sidebarFixedButton,
      sidebarAutoActivateChild: layoutState.autoActivateChild,
    },
    locale,
  }

  const defaultPreferenceContext: PreferenceContextValues = {
    theme: {
      mode: themeState.defaultTheme,
      primaryColor: 'none',
      customPrimaryColor: DEFAULT_CUSTOM_COLOR,
      radius: null,
      fontSize: DEFAULT_FONT_SIZE,
      grayMode: false,
      weakMode: false,
    },
    layout: {
      layoutType: layoutState.defaultLayoutType,
      collapsible: layoutState.defaultCollapsible,
      variant: layoutState.defaultVariant,
      contentCompact: layoutState.defaultContentCompact,
      accordion: layoutState.defaultAccordion,
      navigationStyle: layoutState.defaultNavigationStyle,
      navigationSplit: layoutState.defaultNavigationSplit,
      footerEnabled: layoutState.defaultFooterEnabled,
      footerFixed: layoutState.defaultFooterFixed,
      sidebarEnabled: layoutState.defaultSidebarEnabled,
      sidebarWidth: layoutState.defaultSidebarWidth,
      sidebarDraggable: layoutState.defaultSidebarDraggable,
      sidebarCollapsed: layoutState.defaultSidebarCollapsed,
      sidebarExpandOnHover: layoutState.defaultSidebarExpandOnHover,
      sidebarCollapsedShowTitle: layoutState.defaultSidebarCollapsedShowTitle,
      sidebarCollapsedButton: layoutState.defaultSidebarCollapsedButton,
      sidebarFixedButton: layoutState.defaultSidebarFixedButton,
      sidebarAutoActivateChild: layoutState.defaultAutoActivateChild,
    },
    locale: defaultLocale,
  }

  const hasPreferencesChanged = usePreferencesDiff(
    preferenceContext,
    defaultPreferenceContext
  )

  const handleReset = () => {
    setOpen(true)
    resetTheme()
    resetPrimaryColor()
    resetRadius()
    resetFontSize()
    resetGrayMode()
    resetWeakMode()
    resetLayout()
    resetLocale()
    resetWatermark()
    resetCopyright()
    resetTimezone()
    resetTabbar()
    resetBreadcrumb()
    resetHeader()
    resetTransition()
    resetShortcuts()
    resetThemePreferences()
    resetAppPreferences()
    resetWidgetPreferences()
  }

  const handleCopyPreferences = async () => {
    const snapshot = buildPreferencesSnapshot(preferenceContext)

    try {
      await navigator.clipboard.writeText(JSON.stringify(snapshot, null, 2))
      toast.success(t('common.settings.copyPreferencesSuccess'))
    } catch {
      toast.error(t('common.settings.copyPreferencesError'))
    }
  }

  // Resets every preference, then signs out and reloads the app, matching
  // vben's "clear cache and logout" action in the preferences drawer.
  const handleClearCacheAndLogout = () => {
    handleReset()
    useAuthStore.getState().auth.reset()
    window.location.assign('/sign-in')
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(nextOpen, details) => {
        if (!nextOpen && guardEscape(details)) return
        setPreferencesOpen(nextOpen)
      }}
    >
      {showTrigger && (
        <SheetTrigger
          render={
            <Button
              size='icon'
              variant='ghost'
              aria-label={t('common.actions.openThemeSettings')}
              className={cn('rounded-full', triggerClassName)}
            />
          }
        >
          <Settings aria-hidden='true' />
        </SheetTrigger>
      )}
      <SheetContent className='flex flex-col'>
        <SheetHeader className='pb-0 text-start'>
          <div className='flex items-start justify-between gap-2'>
            <div className='flex flex-col gap-1.5'>
              <SheetTitle>{t('common.settings.title')}</SheetTitle>
              <SheetDescription>
                {t('common.settings.description')}
              </SheetDescription>
            </div>
            {/* vben places the reset action in the drawer header, next to the
                sticky-navigation pin, instead of the footer. */}
            <div className='me-8 flex items-center'>
              <Button
                size='icon'
                variant='ghost'
                className='relative rounded-full'
                aria-label={t('common.settings.resetAllAria')}
                title={t('common.settings.resetAllAria')}
                disabled={!hasPreferencesChanged}
                onClick={handleReset}
              >
                {/* vben marks the reset button with a dot while preferences
                    differ from their defaults. */}
                {hasPreferencesChanged && (
                  <span
                    aria-hidden='true'
                    data-slot='preferences-diff-dot'
                    className='absolute top-0.5 right-0.5 size-2 rounded-sm bg-primary'
                  />
                )}
                <RotateCcw aria-hidden='true' />
              </Button>
              <Button
                size='icon'
                variant='ghost'
                className='rounded-full'
                aria-label={
                  enableStickyPreferencesNavigationBar
                    ? t('common.settings.disableStickyPreferencesNavigationBar')
                    : t('common.settings.enableStickyPreferencesNavigationBar')
                }
                title={
                  enableStickyPreferencesNavigationBar
                    ? t('common.settings.disableStickyPreferencesNavigationBar')
                    : t('common.settings.enableStickyPreferencesNavigationBar')
                }
                onClick={() =>
                  setEnableStickyPreferencesNavigationBar(
                    !enableStickyPreferencesNavigationBar
                  )
                }
              >
                {enableStickyPreferencesNavigationBar ? (
                  <PinOff aria-hidden='true' />
                ) : (
                  <Pin aria-hidden='true' />
                )}
              </Button>
            </div>
          </div>
        </SheetHeader>
        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as PreferencesTab)}
          className='min-h-0 flex-1 gap-0'
        >
          <div className='min-h-0 flex-1 overflow-y-auto'>
            <div
              className={cn(
                'px-4 pb-2',
                enableStickyPreferencesNavigationBar &&
                  'sticky top-0 z-10 bg-background'
              )}
            >
              <TabsList
                className='grid w-full grid-cols-4'
                aria-label={t('common.settings.tabs.ariaLabel')}
              >
                <TabsTrigger value='appearance'>
                  {t('common.settings.tabs.appearance')}
                </TabsTrigger>
                <TabsTrigger value='layout'>
                  {t('common.settings.tabs.layout')}
                </TabsTrigger>
                <TabsTrigger value='shortcutKey'>
                  {t('common.settings.tabs.shortcutKeys')}
                </TabsTrigger>
                <TabsTrigger value='general'>
                  {t('common.settings.tabs.general')}
                </TabsTrigger>
              </TabsList>
            </div>
            <div className='px-4 pb-2'>
              <TabsContent value='appearance' className='space-y-8'>
                <ThemeConfig />
                <ThemeColorConfig />
                <RadiusConfig />
                <FontSizeConfig />
                <ColorModeConfig />
              </TabsContent>
              <TabsContent value='layout' className='space-y-8'>
                <LayoutModeConfig />
                <ContentConfig />
                <SidebarPreferencesConfig />
                <HeaderConfig />
                <NavigationConfig />
                <BreadcrumbConfig />
                <TabbarConfig />
                <WidgetConfig />
                <FooterConfig />
                <CopyrightConfig />
              </TabsContent>
              <TabsContent value='shortcutKey' className='space-y-8'>
                <ShortcutKeysConfig />
              </TabsContent>
              <TabsContent value='general' className='space-y-8'>
                <LanguageConfig />
                <TimezoneConfig />
                <DynamicTitleConfig />
                <WatermarkConfig />
                <CheckUpdatesConfig />
                <CopyPreferencesConfig />
                <AccessModeConfig />
                <LoginExpiredConfig />
                <PreferencesVisibilityConfig />
                <RefreshTokenConfig />
                <ZIndexConfig />
                <AnimationConfig />
              </TabsContent>
            </div>
          </div>
        </Tabs>
        <SheetFooter className='gap-2'>
          {enableCopyPreferences && (
            <Button
              variant='outline'
              className='w-full'
              disabled={!hasPreferencesChanged}
              onClick={handleCopyPreferences}
              aria-label={t('common.settings.copyPreferences')}
            >
              <Copy aria-hidden='true' />
              {t('common.settings.copyPreferences')}
            </Button>
          )}
          <Button
            variant='ghost'
            className='w-full text-muted-foreground'
            onClick={handleClearCacheAndLogout}
            aria-label={t('common.settings.clearCacheAndLogout')}
          >
            <LogOut aria-hidden='true' />
            {t('common.settings.clearCacheAndLogout')}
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
        'mb-3 flex items-center gap-2 text-sm leading-none font-semibold tracking-tight',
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

/**
 * vben renders a small help icon next to a preference label whenever the item
 * accepts a `tip` (`switch-item.vue` / `select-item.vue` / `number-field-item`).
 */
function TipIcon({ tip }: { tip: string }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            data-slot='preference-tip'
            className='ms-1 inline-flex cursor-help items-center'
            onClick={(event) => event.stopPropagation()}
          />
        }
      >
        <CircleHelp className='size-3' aria-hidden='true' />
        <span className='sr-only'>{tip}</span>
      </TooltipTrigger>
      <TooltipContent side='bottom'>
        {/* vben splits multi-line tips on `\n` into separate paragraphs. */}
        {tip.split('\n').map((line, index) => (
          <p key={index}>{line}</p>
        ))}
      </TooltipContent>
    </Tooltip>
  )
}

type PreferenceRowProps = {
  /** Row label, matching vben's `SwitchItem` / `SelectItem` slot content. */
  children: React.ReactNode
  /** Optional help text rendered as a tooltip icon after the label. */
  tip?: string
  /** Extra content between the label and the control (vben's `shortcut` slot). */
  shortcut?: React.ReactNode
  disabled?: boolean
  className?: string
  /** Whether hovering the row highlights it (vben skips it when a tip is set). */
  hoverable?: boolean
  /** Makes the whole row interactive, like vben's `switch-item.vue`. */
  onClick?: () => void
  /** The control rendered on the right edge of the row. */
  control: React.ReactNode
  /** Stable identifier for the row, used by tests to assert ordering. */
  dataKey?: string
}

/**
 * Shared row shell: vben's preference items are full-width rows with a 2px
 * vertical rhythm, rounded corners and an `accent` hover background.
 */
function PreferenceRow({
  children,
  tip,
  shortcut,
  disabled = false,
  className,
  hoverable = true,
  onClick,
  control,
  dataKey,
}: PreferenceRowProps) {
  return (
    <div
      data-slot='preference-row'
      data-key={dataKey}
      data-disabled={disabled || undefined}
      className={cn(
        'my-1 flex w-full items-center justify-between gap-2 rounded-md px-2 py-1',
        hoverable && 'hover:bg-accent',
        onClick && !disabled && 'cursor-pointer',
        disabled && 'pointer-events-none opacity-50',
        className
      )}
      onClick={onClick}
    >
      <span className='flex min-w-0 items-center text-sm'>
        {children}
        {tip && <TipIcon tip={tip} />}
      </span>
      {shortcut && (
        <span className='ms-auto me-2 text-xs opacity-60'>{shortcut}</span>
      )}
      <span className='flex shrink-0 items-center'>{control}</span>
    </div>
  )
}

type SwitchRowProps = {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  /** Accessible name for the switch itself (`getByRole('switch')`). */
  ariaLabel: string
  children: React.ReactNode
  tip?: string
  shortcut?: React.ReactNode
  disabled?: boolean
  dataKey?: string
}

/**
 * A switch row whose whole row is clickable, like vben's `switch-item.vue`
 * (`@click="handleClick"` on the wrapper plus `@click.stop` on the switch).
 */
function SwitchRow({
  checked,
  onCheckedChange,
  ariaLabel,
  children,
  tip,
  shortcut,
  disabled = false,
  dataKey,
}: SwitchRowProps) {
  return (
    <PreferenceRow
      tip={tip}
      shortcut={shortcut}
      disabled={disabled}
      dataKey={dataKey}
      className='py-2.5'
      onClick={() => onCheckedChange(!checked)}
      control={
        /* `flex` keeps the wrapper from adding a text line box, which would make
           the row 44px tall instead of vben's 40px. */
        <span className='flex' onClick={(event) => event.stopPropagation()}>
          <Switch
            checked={checked}
            onCheckedChange={onCheckedChange}
            disabled={disabled}
            aria-label={ariaLabel}
          />
        </span>
      }
    >
      {children}
    </PreferenceRow>
  )
}

type NumberFieldRowProps = {
  label: string
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step?: number
  /** Accessible name for the input (`getByRole('spinbutton')`). */
  ariaLabel: string
  decreaseLabel: string
  increaseLabel: string
  disabled?: boolean
  tip?: string
  dataKey?: string
}

/**
 * Mirrors vben's `number-field-item.vue`: the label on the left and a compact
 * 165px stepper pinned to the right edge of the row.
 */
function NumberFieldRow({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  ariaLabel,
  decreaseLabel,
  increaseLabel,
  disabled = false,
  tip,
  dataKey,
}: NumberFieldRowProps) {
  return (
    <PreferenceRow
      tip={tip}
      disabled={disabled}
      dataKey={dataKey}
      hoverable={!tip}
      control={
        <div className='flex h-9 w-[165px] items-center rounded-md border border-input shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50'>
          <button
            type='button'
            aria-label={decreaseLabel}
            disabled={disabled || value <= min}
            onClick={() => onChange(value - step)}
            className='flex h-full w-8 shrink-0 items-center justify-center text-muted-foreground hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50'
          >
            <Minus className='size-3.5' aria-hidden='true' />
          </button>
          <Input
            type='number'
            min={min}
            max={max}
            step={step}
            value={String(value)}
            disabled={disabled}
            aria-label={ariaLabel}
            onChange={(event) => {
              const next = Number.parseInt(event.target.value, 10)
              if (!Number.isNaN(next)) {
                onChange(Math.min(max, Math.max(min, next)))
              }
            }}
            className='h-full w-full flex-1 rounded-none border-0 bg-transparent px-0 text-center text-sm shadow-none focus-visible:ring-0 dark:bg-transparent'
          />
          <button
            type='button'
            aria-label={increaseLabel}
            disabled={disabled || value >= max}
            onClick={() => onChange(value + step)}
            className='flex h-full w-8 shrink-0 items-center justify-center text-muted-foreground hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50'
          >
            <Plus className='size-3.5' aria-hidden='true' />
          </button>
        </div>
      }
    >
      {label}
    </PreferenceRow>
  )
}

type InputRowProps = {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  /** Accessible name for the input, defaults to the label. */
  ariaLabel?: string
  disabled?: boolean
  tip?: string
}

/** Mirrors vben's `input-item.vue`: 165px input on the right of the row. */
function InputRow({
  label,
  value,
  onChange,
  placeholder,
  ariaLabel,
  disabled = false,
  tip,
}: InputRowProps) {
  const { t } = useTranslation()
  return (
    <PreferenceRow
      disabled={disabled}
      tip={tip}
      hoverable={!tip}
      control={
        <div className='relative'>
          <Input
            value={value}
            placeholder={placeholder}
            disabled={disabled}
            aria-label={ariaLabel ?? label}
            onChange={(event) => onChange(event.target.value)}
            className='h-8 w-[165px]'
          />
          {/* vben's `input-item.vue` overlays a CircleX clear button. */}
          {value && !disabled && (
            <button
              type='button'
              tabIndex={-1}
              aria-label={t('common.settings.clearInput', {
                name: ariaLabel ?? label,
              })}
              data-slot='preference-input-clear'
              onClick={() => onChange('')}
              className='absolute top-1/2 right-1 flex size-4 -translate-y-1/2 items-center justify-center text-foreground/60 hover:text-foreground'
            >
              <CircleX className='size-3' aria-hidden='true' />
            </button>
          )}
        </div>
      }
    >
      {label}
    </PreferenceRow>
  )
}

type SelectRowProps<T extends string> = {
  label: string
  value: T
  onChange: (value: T) => void
  items: ReadonlyArray<{ value: T; label: string }>
  /** Accessible name for the select trigger (`getByRole('combobox')`). */
  ariaLabel?: string
  disabled?: boolean
  tip?: string
  dataKey?: string
}

/**
 * Mirrors vben's `select-item.vue`: the label on the left and a 165px `Select`
 * pinned to the right edge of the row.
 */
function SelectRow<T extends string>({
  label,
  value,
  onChange,
  items,
  ariaLabel,
  disabled = false,
  tip,
  dataKey,
}: SelectRowProps<T>) {
  return (
    <PreferenceRow
      disabled={disabled}
      tip={tip}
      dataKey={dataKey}
      hoverable={!tip}
      control={
        <Select
          value={value}
          onValueChange={(next) => {
            if (next) onChange(next as T)
          }}
        >
          <SelectTrigger
            className='h-8 w-[165px]'
            aria-label={ariaLabel ?? label}
            disabled={disabled}
          >
            <SelectValue>
              {items.find((item) => item.value === value)?.label}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      }
    >
      {label}
    </PreferenceRow>
  )
}

type ToggleRowProps = {
  label: string
  children: React.ReactNode
  disabled?: boolean
  tip?: string
}

/**
 * Mirrors vben's `toggle-item.vue`: a row label with the segmented control
 * pinned to the right edge.
 */
function ToggleRow({ label, children, disabled = false, tip }: ToggleRowProps) {
  return (
    <PreferenceRow
      tip={tip}
      disabled={disabled}
      hoverable={!tip}
      control={
        <div
          role='group'
          aria-label={label}
          className='flex items-center gap-2'
        >
          {children}
        </div>
      }
    >
      {label}
    </PreferenceRow>
  )
}

type ToggleButtonProps = {
  active: boolean
  onClick: () => void
  children: React.ReactNode
  disabled?: boolean
  ariaLabel?: string
}

/** The `outline` / `h-7` segmented button used inside `ToggleRow`. */
function ToggleButton({
  active,
  onClick,
  children,
  disabled,
  ariaLabel,
}: ToggleButtonProps) {
  return (
    <Button
      type='button'
      variant='outline'
      size='sm'
      disabled={disabled}
      aria-pressed={active}
      aria-label={ariaLabel}
      onClick={onClick}
      className={cn(
        'h-7 rounded-sm font-normal',
        active &&
          'border-primary bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground'
      )}
    >
      {children}
    </Button>
  )
}

/**
 * Preset card used by the layout, content and theme pickers. Mirrors vben's
 * `.outline-box` (`internal/tailwind-config/src/theme.css`): a 1px border that
 * becomes a 2px primary border when active and shows a primary outline on
 * hover, with the caption centered underneath.
 */
function RadioGroupItem({
  item,
}: {
  item: {
    value: string
    label: string
    tip?: string
    icon: (props: SVGProps<SVGSVGElement>) => React.ReactElement
    ariaLabel?: string
  }
}) {
  const { t } = useTranslation()
  return (
    <RadioPrimitive.Root
      value={item.value}
      className={cn(
        'group flex w-25 cursor-pointer flex-col outline-none',
        'transition duration-200 ease-in'
      )}
      aria-label={
        item.ariaLabel ??
        `${t('common.actions.select')} ${item.label.toLowerCase()}`
      }
      aria-describedby={`${item.value}-description`}
    >
      <div
        className={cn(
          'relative flex items-center justify-center rounded-md p-1',
          'outline-1 outline-border',
          // vben's `.outline-box::after` hover overlay.
          'after:pointer-events-none after:absolute after:inset-0 after:rounded-md',
          'after:opacity-0 after:outline-2 after:outline-primary',
          'after:transition-all after:duration-300 after:content-[""]',
          'hover:after:opacity-100',
          'group-data-checked:outline-2 group-data-checked:outline-primary',
          'group-data-checked:after:hidden',
          'group-focus-visible:outline-2 group-focus-visible:outline-primary'
        )}
        role='img'
        aria-label={`${item.label} option preview`}
      >
        <item.icon
          className={cn(
            // vben keeps the preview art at its intrinsic 104x66 height, giving
            // a 74px tall card once the 4px padding is added.
            'h-[66px] w-full'
          )}
          aria-hidden='true'
        />
      </div>
      <div
        className={cn(
          'mt-2 flex items-center justify-center text-center text-xs',
          'text-muted-foreground group-hover:text-foreground'
        )}
        id={`${item.value}-description`}
        aria-live='polite'
      >
        <span>{item.label}</span>
        {item.tip && <TipIcon tip={item.tip} />}
      </div>
    </RadioPrimitive.Root>
  )
}

function ThemeConfig() {
  const { defaultTheme, theme, setTheme } = useTheme()
  const {
    semiDarkSidebar,
    semiDarkSidebarSub,
    semiDarkHeader,
    setSemiDarkSidebar,
    setSemiDarkSidebarSub,
    setSemiDarkHeader,
    reset: resetSemiDark,
  } = useThemePreferenceStore()
  const { layoutType } = useLayout()
  const { t } = useTranslation()

  const isDarkTheme = theme === 'dark'
  // vben disables the semi dark sidebar for the horizontal and full content
  // layouts, and the sub-menu switch unless the two-column layout is active.
  const isTwoColumnLayout = hasTwoColumnLayout(layoutType)
  const isDefault =
    theme === defaultTheme &&
    semiDarkSidebar === DEFAULT_THEME_PREFERENCES.semiDarkSidebar &&
    semiDarkSidebarSub === DEFAULT_THEME_PREFERENCES.semiDarkSidebarSub &&
    semiDarkHeader === DEFAULT_THEME_PREFERENCES.semiDarkHeader

  return (
    <div>
      <SectionTitle
        title={t('common.theme.title')}
        showReset={!isDefault}
        onReset={() => {
          setTheme(defaultTheme)
          resetSemiDark()
        }}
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
          <RadioGroupItem key={item.value} item={item} />
        ))}
      </RadioGroupPrimitive>
      <div className='mt-4 flex w-full max-w-md flex-col'>
        <SwitchRow
          checked={semiDarkSidebar}
          onCheckedChange={setSemiDarkSidebar}
          ariaLabel={t('common.theme.darkSidebar')}
          disabled={
            isDarkTheme ||
            isHeaderNavLayout(layoutType) ||
            isFullContentLayout(layoutType)
          }
          tip={t('common.theme.darkSidebarTip')}
        >
          {t('common.theme.darkSidebar')}
        </SwitchRow>
        <SwitchRow
          checked={semiDarkSidebarSub}
          onCheckedChange={setSemiDarkSidebarSub}
          ariaLabel={t('common.theme.darkSidebarSub')}
          disabled={isDarkTheme || !semiDarkSidebar || !isTwoColumnLayout}
          tip={t('common.theme.darkSidebarSubTip')}
        >
          {t('common.theme.darkSidebarSub')}
        </SwitchRow>
        <SwitchRow
          checked={semiDarkHeader}
          onCheckedChange={setSemiDarkHeader}
          ariaLabel={t('common.theme.darkHeader')}
          disabled={isDarkTheme}
        >
          {t('common.theme.darkHeader')}
        </SwitchRow>
      </div>
      <div id='theme-description' className='sr-only'>
        {t('common.theme.description')}
      </div>
    </div>
  )
}

function ThemeColorConfig() {
  const {
    primaryColor,
    customPrimaryColor,
    resolvedTheme,
    setPrimaryColor,
    resetPrimaryColor,
  } = useTheme()
  const { t } = useTranslation()

  // The 50–950 scale vben generates for the active primary colour.
  const preset = THEME_COLOR_PRESETS.find((item) => item.type === primaryColor)
  const paletteHex =
    primaryColor === 'none'
      ? null
      : primaryColor === 'custom'
        ? customPrimaryColor
        : preset
          ? hslToHex(resolvedTheme === 'dark' ? preset.dark : preset.light)
          : null
  const palette = paletteHex ? generateColorPalette(paletteHex) : null

  return (
    <div>
      <SectionTitle
        title={t('common.settings.themeColor.title')}
        showReset={primaryColor !== 'none'}
        onReset={resetPrimaryColor}
        resetAriaLabel={t('common.settings.themeColor.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.themeColor.radioAria')}
        aria-describedby='theme-color-description'
        className='flex w-full flex-wrap justify-between'
      >
        {THEME_COLOR_PRESETS.map((preset) => {
          const selected = primaryColor === preset.type
          const label = t(`common.settings.themeColor.presets.${preset.type}`)

          // vben's `.outline-box` card chrome, shared with the layout presets.
          const boxClass = cn(
            'relative flex items-center justify-center rounded-md p-1',
            'outline-1 outline-border',
            'after:pointer-events-none after:absolute after:inset-0 after:rounded-md',
            'after:opacity-0 after:outline-2 after:outline-primary',
            'after:transition-all after:duration-300 after:content-[""]',
            'hover:after:opacity-100',
            selected && 'outline-2 outline-primary after:hidden'
          )

          return (
            <div key={preset.type} className='flex cursor-pointer flex-col'>
              {preset.type === 'custom' ? (
                <label className={cn(boxClass, 'group')}>
                  <span className='flex size-full items-center justify-center px-9 py-2'>
                    <span className='relative flex size-5 items-center justify-center rounded-sm'>
                      <UserRoundPen
                        className='absolute z-[1] size-5 opacity-60 group-hover:opacity-100'
                        aria-hidden='true'
                      />
                      <input
                        type='color'
                        className='absolute inset-0 cursor-pointer opacity-0'
                        aria-label={t('common.settings.themeColor.customAria')}
                        value={customPrimaryColor}
                        onChange={(event) =>
                          setPrimaryColor('custom', event.target.value)
                        }
                      />
                    </span>
                  </span>
                </label>
              ) : (
                <button
                  type='button'
                  aria-pressed={selected}
                  aria-label={t('common.settings.themeColor.selectAria', {
                    color: label,
                  })}
                  onClick={() => setPrimaryColor(preset.type)}
                  className={boxClass}
                >
                  <span
                    className='mx-9 my-2 size-5 rounded-md'
                    style={{ backgroundColor: preset.swatch }}
                    aria-hidden='true'
                  />
                </button>
              )}
              <div className='my-2 text-center text-xs text-muted-foreground'>
                {label}
              </div>
            </div>
          )
        })}
      </div>
      <div id='theme-color-description' className='sr-only'>
        {t('common.settings.themeColor.description')}
      </div>
      {palette && (
        <div
          className='mt-3 flex w-full max-w-md overflow-hidden rounded-md border'
          aria-label={t('common.settings.themeColor.paletteAria')}
          data-slot='primary-color-palette'
        >
          {[50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map(
            (level) => (
              <span
                key={level}
                title={`--primary-${level}`}
                data-level={level}
                className='h-6 flex-1'
                style={{ backgroundColor: palette[level] }}
              />
            )
          )}
        </div>
      )}
    </div>
  )
}

function RadiusConfig() {
  const { radius, setRadius, resetRadius } = useTheme()
  const { t } = useTranslation()

  return (
    <div>
      <SectionTitle
        title={t('common.settings.radius.title')}
        showReset={radius !== null}
        onReset={resetRadius}
        resetAriaLabel={t('common.settings.radius.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.radius.radioAria')}
        aria-describedby='radius-description'
        className='flex w-full max-w-md flex-wrap gap-2'
      >
        {RADIUS_OPTIONS.map((option) => (
          <Button
            key={option}
            type='button'
            variant='outline'
            size='sm'
            aria-pressed={radius === option}
            onClick={() => setRadius(option)}
            className={cn(
              'h-7 w-16 rounded-sm font-normal',
              radius === option &&
                'border-primary bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground'
            )}
          >
            {option}
          </Button>
        ))}
      </div>
      <div id='radius-description' className='sr-only'>
        {t('common.settings.radius.description')}
      </div>
    </div>
  )
}

function FontSizeConfig() {
  const { fontSize, setFontSize, resetFontSize } = useTheme()
  const { t } = useTranslation()

  return (
    <div>
      <SectionTitle
        title={t('common.settings.fontSize.title')}
        showReset={fontSize !== DEFAULT_FONT_SIZE}
        onReset={resetFontSize}
        resetAriaLabel={t('common.settings.fontSize.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.fontSize.title')}
        aria-describedby='font-size-description'
        className='flex w-full max-w-md flex-col'
      >
        <NumberFieldRow
          label={t('common.settings.fontSize.title')}
          value={fontSize}
          onChange={setFontSize}
          min={FONT_SIZE_MIN}
          max={FONT_SIZE_MAX}
          ariaLabel={t('common.settings.fontSize.title')}
          decreaseLabel={t('common.settings.fontSize.decrease')}
          increaseLabel={t('common.settings.fontSize.increase')}
          tip={t('common.settings.fontSize.tip')}
        />
      </div>
      <div id='font-size-description' className='sr-only'>
        {t('common.settings.fontSize.description')}
      </div>
    </div>
  )
}

function ColorModeConfig() {
  const {
    grayMode,
    weakMode,
    setGrayMode,
    setWeakMode,
    resetGrayMode,
    resetWeakMode,
  } = useTheme()
  const { t } = useTranslation()

  const switches: Array<{
    key: string
    label: string
    checked: boolean
    onChange: (checked: boolean) => void
  }> = [
    {
      key: 'weakMode',
      label: t('common.settings.colorMode.weakMode'),
      checked: weakMode,
      onChange: setWeakMode,
    },
    {
      key: 'grayMode',
      label: t('common.settings.colorMode.grayMode'),
      checked: grayMode,
      onChange: setGrayMode,
    },
  ]

  return (
    <div>
      <SectionTitle
        title={t('common.settings.colorMode.title')}
        showReset={grayMode || weakMode}
        onReset={() => {
          resetGrayMode()
          resetWeakMode()
        }}
        resetAriaLabel={t('common.settings.colorMode.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.colorMode.title')}
        aria-describedby='color-mode-description'
        className='flex w-full max-w-md flex-col'
      >
        {switches.map((item) => (
          <SwitchRow
            key={item.key}
            checked={item.checked}
            onCheckedChange={item.onChange}
            ariaLabel={item.label}
          >
            {item.label}
          </SwitchRow>
        ))}
      </div>
      <div id='color-mode-description' className='sr-only'>
        {t('common.settings.colorMode.description')}
      </div>
    </div>
  )
}

function SidebarPreferencesConfig() {
  const {
    defaultSidebarEnabled,
    sidebarEnabled,
    setSidebarEnabled,
    defaultSidebarWidth,
    sidebarWidth,
    setSidebarWidth,
    defaultSidebarDraggable,
    sidebarDraggable,
    setSidebarDraggable,
    defaultSidebarCollapsed,
    sidebarCollapsed,
    setSidebarCollapsed,
    defaultSidebarExpandOnHover,
    sidebarExpandOnHover,
    setSidebarExpandOnHover,
    defaultSidebarCollapsedShowTitle,
    sidebarCollapsedShowTitle,
    setSidebarCollapsedShowTitle,
    defaultSidebarCollapsedButton,
    sidebarCollapsedButton,
    setSidebarCollapsedButton,
    defaultSidebarFixedButton,
    sidebarFixedButton,
    setSidebarFixedButton,
    defaultAutoActivateChild,
    autoActivateChild,
    setAutoActivateChild,
    layoutType,
  } = useLayout()
  const { t } = useTranslation()

  const isDefault =
    sidebarEnabled === defaultSidebarEnabled &&
    sidebarWidth === defaultSidebarWidth &&
    sidebarDraggable === defaultSidebarDraggable &&
    sidebarCollapsed === defaultSidebarCollapsed &&
    sidebarExpandOnHover === defaultSidebarExpandOnHover &&
    sidebarCollapsedShowTitle === defaultSidebarCollapsedShowTitle &&
    sidebarCollapsedButton === defaultSidebarCollapsedButton &&
    sidebarFixedButton === defaultSidebarFixedButton &&
    autoActivateChild === defaultAutoActivateChild

  // vben disables the whole sidebar block for the presets that do not render a
  // sidebar (`header-nav` and `full-content`), see `preferences-drawer.vue`.
  const blockDisabled = !hasSidebarLayout(layoutType)

  // vben enables `autoActivateChild` for the mixed navigation layouts only.
  const canAutoActivateChild = hasAutoActivateChildLayout(layoutType)

  const sidebarButtons = [
    {
      key: 'collapsed',
      label: t('common.settings.sidebarPreferences.buttonCollapsed'),
      checked: sidebarCollapsedButton,
      onCheckedChange: setSidebarCollapsedButton,
    },
    {
      key: 'fixed',
      label: t('common.settings.sidebarPreferences.buttonFixed'),
      checked: sidebarFixedButton,
      onCheckedChange: setSidebarFixedButton,
    },
  ]

  return (
    <div>
      <SectionTitle
        title={t('common.settings.sidebarPreferences.title')}
        showReset={!isDefault}
        onReset={() => {
          setSidebarEnabled(defaultSidebarEnabled)
          setSidebarWidth(defaultSidebarWidth)
          setSidebarDraggable(defaultSidebarDraggable)
          setSidebarCollapsed(defaultSidebarCollapsed)
          setSidebarExpandOnHover(defaultSidebarExpandOnHover)
          setSidebarCollapsedShowTitle(defaultSidebarCollapsedShowTitle)
          setSidebarCollapsedButton(defaultSidebarCollapsedButton)
          setSidebarFixedButton(defaultSidebarFixedButton)
          setAutoActivateChild(defaultAutoActivateChild)
        }}
        resetAriaLabel={t('common.settings.sidebarPreferences.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.sidebarPreferences.title')}
        aria-describedby='sidebar-preferences-description'
        className='flex w-full max-w-md flex-col'
      >
        <SwitchRow
          checked={sidebarEnabled}
          onCheckedChange={setSidebarEnabled}
          ariaLabel={t('common.settings.sidebarPreferences.enable')}
          disabled={blockDisabled}
        >
          {t('common.settings.sidebarPreferences.enable')}
        </SwitchRow>
        <SwitchRow
          checked={sidebarDraggable}
          onCheckedChange={setSidebarDraggable}
          ariaLabel={t('common.settings.sidebarPreferences.draggable')}
          disabled={blockDisabled || !sidebarEnabled}
        >
          {t('common.settings.sidebarPreferences.draggable')}
        </SwitchRow>
        <SwitchRow
          checked={sidebarCollapsed}
          onCheckedChange={setSidebarCollapsed}
          ariaLabel={t('common.settings.sidebarPreferences.collapsed')}
          disabled={blockDisabled || !sidebarEnabled}
        >
          {t('common.settings.sidebarPreferences.collapsed')}
        </SwitchRow>
        <SwitchRow
          checked={sidebarExpandOnHover}
          onCheckedChange={setSidebarExpandOnHover}
          ariaLabel={t('common.settings.sidebarPreferences.expandOnHover')}
          disabled={blockDisabled || !sidebarEnabled || !sidebarCollapsed}
          tip={t('common.settings.sidebarPreferences.expandOnHoverTip')}
        >
          {t('common.settings.sidebarPreferences.expandOnHover')}
        </SwitchRow>
        <SwitchRow
          checked={sidebarCollapsedShowTitle}
          onCheckedChange={setSidebarCollapsedShowTitle}
          ariaLabel={t('common.settings.sidebarPreferences.collapsedShowTitle')}
          disabled={blockDisabled || !sidebarEnabled || !sidebarCollapsed}
        >
          {t('common.settings.sidebarPreferences.collapsedShowTitle')}
        </SwitchRow>
        <SwitchRow
          checked={autoActivateChild}
          onCheckedChange={setAutoActivateChild}
          ariaLabel={t('common.settings.sidebarPreferences.autoActivateChild')}
          disabled={blockDisabled || !sidebarEnabled || !canAutoActivateChild}
          tip={t('common.settings.sidebarPreferences.autoActivateChildTip')}
        >
          {t('common.settings.sidebarPreferences.autoActivateChild')}
        </SwitchRow>
        <div className='flex flex-col gap-1 text-sm'>
          <span className='text-muted-foreground'>
            {t('common.settings.sidebarPreferences.buttons')}
          </span>
          <div
            role='group'
            aria-label={t('common.settings.sidebarPreferences.buttons')}
            className='flex flex-wrap gap-2'
          >
            {sidebarButtons.map((option) => (
              <Button
                key={option.key}
                type='button'
                variant='outline'
                size='sm'
                /* vben's `CheckboxItem` never receives `disabled`, so these
                   stay clickable even without a sidebar. */
                aria-pressed={option.checked}
                aria-label={option.label}
                onClick={() => option.onCheckedChange(!option.checked)}
                className={cn(
                  'h-7 rounded-sm font-normal',
                  option.checked &&
                    'border-primary bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground'
                )}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </div>
        <NumberFieldRow
          label={t('common.settings.sidebarPreferences.width')}
          value={sidebarWidth}
          onChange={(value) => setSidebarWidth(value)}
          min={SIDEBAR_WIDTH_MIN}
          max={SIDEBAR_WIDTH_MAX}
          step={SIDEBAR_WIDTH_STEP}
          disabled={blockDisabled || !sidebarEnabled}
          ariaLabel={t('common.settings.sidebarPreferences.width')}
          decreaseLabel={t('common.settings.sidebarPreferences.decrease')}
          increaseLabel={t('common.settings.sidebarPreferences.increase')}
          tip={t('common.settings.sidebarPreferences.tip')}
        />
      </div>
      <div id='sidebar-preferences-description' className='sr-only'>
        {t('common.settings.sidebarPreferences.description')}
      </div>
    </div>
  )
}

function LayoutModeConfig() {
  const { defaultLayoutType, layoutType, setLayoutType } = useLayout()
  const { t } = useTranslation()

  const presets = [
    {
      value: 'sidebar-nav',
      label: t('common.settings.layoutMode.sidebarNav'),
      tip: t('common.settings.layoutMode.sidebarNavTip'),
      icon: IconLayoutDefault,
    },
    {
      value: 'sidebar-mixed-nav',
      label: t('common.settings.layoutMode.sidebarMixedNav'),
      tip: t('common.settings.layoutMode.sidebarMixedNavTip'),
      icon: IconLayoutSidebarMixed,
    },
    {
      value: 'header-nav',
      label: t('common.settings.layoutMode.headerNav'),
      tip: t('common.settings.layoutMode.headerNavTip'),
      icon: IconLayoutHeaderNav,
    },
    {
      value: 'header-sidebar-nav',
      label: t('common.settings.layoutMode.headerSidebarNav'),
      tip: t('common.settings.layoutMode.headerSidebarNavTip'),
      icon: IconLayoutHeaderSidebar,
    },
    {
      value: 'mixed-nav',
      label: t('common.settings.layoutMode.mixedNav'),
      tip: t('common.settings.layoutMode.mixedNavTip'),
      icon: IconLayoutMixed,
    },
    {
      value: 'header-mixed-nav',
      label: t('common.settings.layoutMode.headerMixedNav'),
      tip: t('common.settings.layoutMode.headerMixedNavTip'),
      icon: IconLayoutHeaderMixed,
    },
    {
      value: 'full-content',
      label: t('common.settings.layoutMode.fullContent'),
      tip: t('common.settings.layoutMode.fullContentTip'),
      icon: IconLayoutFullContent,
    },
  ] as const

  return (
    <div className='max-md:hidden'>
      <SectionTitle
        title={t('common.settings.layoutMode.title')}
        showReset={layoutType !== defaultLayoutType}
        onReset={() => setLayoutType(defaultLayoutType)}
        resetAriaLabel={t('common.settings.layoutMode.resetAria')}
      />
      <RadioGroupPrimitive
        value={layoutType}
        onValueChange={(value) => setLayoutType(value as LayoutType)}
        className='flex w-full flex-wrap gap-5'
        aria-label={t('common.settings.layoutMode.radioAria')}
        aria-describedby='layout-mode-description'
      >
        {presets.map((item) => (
          <RadioGroupItem key={item.value} item={item} />
        ))}
      </RadioGroupPrimitive>
      <div id='layout-mode-description' className='sr-only'>
        {t('common.settings.layoutMode.description')}
      </div>
    </div>
  )
}

function ContentConfig() {
  const { defaultContentCompact, contentCompact, setContentCompact } =
    useLayout()
  const { t } = useTranslation()
  return (
    <div className='max-md:hidden'>
      <SectionTitle
        title={t('common.settings.content.title')}
        showReset={contentCompact !== defaultContentCompact}
        onReset={() => setContentCompact(defaultContentCompact)}
        resetAriaLabel={t('common.settings.content.resetAria')}
      />
      <RadioGroupPrimitive
        value={contentCompact}
        onValueChange={(value) =>
          setContentCompact(value as 'wide' | 'compact')
        }
        className='flex w-full gap-5'
        aria-label={t('common.settings.content.radioAria')}
        aria-describedby='content-description'
      >
        {[
          {
            value: 'wide',
            label: t('common.settings.content.wide'),
            icon: IconContentWide,
          },
          {
            value: 'compact',
            label: t('common.settings.content.compact'),
            icon: IconContentCompact,
          },
        ].map((item) => (
          <RadioGroupItem
            key={item.value}
            item={{
              ...item,
              ariaLabel: t('common.settings.content.selectAria', {
                width: item.label,
              }),
            }}
          />
        ))}
      </RadioGroupPrimitive>
      <div id='content-description' className='sr-only'>
        {t('common.settings.content.description')}
      </div>
    </div>
  )
}

function HeaderConfig() {
  const { enabled, mode, menuAlign, setEnabled, setMode, setMenuAlign, reset } =
    useHeaderPreferenceStore()
  const { layoutType } = useLayout()
  const { t } = useTranslation()

  // vben disables the header block for `full-content`, which never renders one.
  const blockDisabled = isFullContentLayout(layoutType)

  const isDefault =
    enabled === DEFAULT_HEADER_PREFERENCES.enabled &&
    mode === DEFAULT_HEADER_PREFERENCES.mode &&
    menuAlign === DEFAULT_HEADER_PREFERENCES.menuAlign

  const modes = [
    { value: 'static', label: t('common.settings.header.modeStatic') },
    { value: 'fixed', label: t('common.settings.header.modeFixed') },
    { value: 'auto', label: t('common.settings.header.modeAuto') },
    {
      value: 'auto-scroll',
      label: t('common.settings.header.modeAutoScroll'),
    },
  ] as const

  const menuAligns = [
    { value: 'start', label: t('common.settings.header.menuAlignStart') },
    { value: 'center', label: t('common.settings.header.menuAlignCenter') },
    { value: 'end', label: t('common.settings.header.menuAlignEnd') },
  ] as const

  return (
    <div>
      <SectionTitle
        title={t('common.settings.header.title')}
        showReset={!isDefault}
        onReset={reset}
        resetAriaLabel={t('common.settings.header.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.header.title')}
        aria-describedby='header-description'
        className='flex w-full max-w-md flex-col'
      >
        <SwitchRow
          checked={enabled}
          onCheckedChange={setEnabled}
          ariaLabel={t('common.settings.header.enable')}
          disabled={blockDisabled}
        >
          {t('common.settings.header.enable')}
        </SwitchRow>
        <PreferenceRow
          disabled={!enabled}
          control={
            <Select
              value={mode}
              onValueChange={(value) => {
                if (value) setMode(value as (typeof modes)[number]['value'])
              }}
            >
              <SelectTrigger
                className='h-8 w-[165px]'
                aria-label={t('common.settings.header.mode')}
              >
                <SelectValue>
                  {modes.find((item) => item.value === mode)?.label}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {modes.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          }
        >
          {t('common.settings.header.mode')}
        </PreferenceRow>
        <ToggleRow
          label={t('common.settings.header.menuAlign')}
          disabled={!enabled}
        >
          {menuAligns.map((option) => (
            <ToggleButton
              key={option.value}
              active={menuAlign === option.value}
              onClick={() => setMenuAlign(option.value)}
            >
              {option.label}
            </ToggleButton>
          ))}
        </ToggleRow>
      </div>
      <div id='header-description' className='sr-only'>
        {t('common.settings.header.description')}
      </div>
    </div>
  )
}

function NavigationConfig() {
  const {
    defaultAccordion,
    accordion,
    setAccordion,
    defaultNavigationStyle,
    navigationStyle,
    setNavigationStyle,
    defaultNavigationSplit,
    navigationSplit,
    setNavigationSplit,
    layoutType,
  } = useLayout()
  const { t } = useTranslation()

  const isDefault =
    accordion === defaultAccordion &&
    navigationStyle === defaultNavigationStyle &&
    navigationSplit === defaultNavigationSplit

  // vben only allows disabling the split menu for the `mixed-nav` preset, and
  // disables the whole navigation block for `full-content`.
  const canSplitNavigation = hasSplitNavLayout(layoutType)
  const blockDisabled = isFullContentLayout(layoutType)

  const styles = [
    {
      value: 'rounded',
      label: t('common.settings.navigation.styleRounded'),
    },
    { value: 'plain', label: t('common.settings.navigation.stylePlain') },
  ] as const

  return (
    <div>
      <SectionTitle
        title={t('common.settings.navigation.title')}
        showReset={!isDefault}
        onReset={() => {
          setAccordion(defaultAccordion)
          setNavigationStyle(defaultNavigationStyle)
          setNavigationSplit(defaultNavigationSplit)
        }}
        resetAriaLabel={t('common.settings.navigation.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.navigation.title')}
        aria-describedby='navigation-description'
        className='flex w-full max-w-md flex-col'
      >
        <ToggleRow
          label={t('common.settings.navigation.style')}
          disabled={blockDisabled}
        >
          {styles.map((option) => (
            <ToggleButton
              key={option.value}
              active={navigationStyle === option.value}
              onClick={() => setNavigationStyle(option.value)}
            >
              {option.label}
            </ToggleButton>
          ))}
        </ToggleRow>
        <SwitchRow
          checked={navigationSplit}
          onCheckedChange={setNavigationSplit}
          ariaLabel={t('common.settings.navigation.split')}
          disabled={!canSplitNavigation || blockDisabled}
          tip={t('common.settings.navigation.splitTip')}
        >
          {t('common.settings.navigation.split')}
        </SwitchRow>
        <SwitchRow
          checked={accordion}
          onCheckedChange={setAccordion}
          ariaLabel={t('common.settings.navigation.accordion')}
          disabled={blockDisabled}
        >
          {t('common.settings.navigation.accordion')}
        </SwitchRow>
      </div>
      <div id='navigation-description' className='sr-only'>
        {t('common.settings.navigation.description')}
      </div>
    </div>
  )
}

function BreadcrumbConfig() {
  const {
    enabled,
    showIcon,
    showHome,
    hideOnlyOne,
    styleType,
    setEnabled,
    setShowIcon,
    setShowHome,
    setHideOnlyOne,
    setStyleType,
    reset,
  } = useBreadcrumbStore()
  const { layoutType } = useLayout()
  const headerEnabled = useHeaderPreferenceStore((state) => state.enabled)
  const { t } = useTranslation()

  // vben only exposes the breadcrumb settings while the current preset renders
  // a breadcrumb, see `showBreadcrumbConfig` in `preferences-drawer.vue`.
  const blockDisabled =
    isFullContentLayout(layoutType) ||
    isMixedNavLayout(layoutType) ||
    isHeaderNavLayout(layoutType) ||
    !headerEnabled ||
    !hasBreadcrumbLayout(layoutType)

  const isDefault =
    enabled === DEFAULT_BREADCRUMB_PREFERENCES.enabled &&
    showIcon === DEFAULT_BREADCRUMB_PREFERENCES.showIcon &&
    showHome === DEFAULT_BREADCRUMB_PREFERENCES.showHome &&
    hideOnlyOne === DEFAULT_BREADCRUMB_PREFERENCES.hideOnlyOne &&
    styleType === DEFAULT_BREADCRUMB_PREFERENCES.styleType

  const switches: Array<{
    key: string
    label: string
    checked: boolean
    disabled: boolean
    onChange: (checked: boolean) => void
  }> = [
    {
      key: 'enabled',
      label: t('common.settings.breadcrumb.enable'),
      checked: enabled,
      disabled: blockDisabled,
      onChange: setEnabled,
    },
    {
      key: 'hideOnlyOne',
      label: t('common.settings.breadcrumb.hideOnlyOne'),
      checked: hideOnlyOne,
      disabled: blockDisabled || !enabled,
      onChange: setHideOnlyOne,
    },
    {
      key: 'showIcon',
      label: t('common.settings.breadcrumb.icon'),
      checked: showIcon,
      disabled: blockDisabled || !enabled,
      onChange: setShowIcon,
    },
    {
      key: 'showHome',
      label: t('common.settings.breadcrumb.home'),
      checked: showHome,
      disabled: blockDisabled || !enabled || !showIcon,
      onChange: setShowHome,
    },
  ]

  return (
    <div>
      <SectionTitle
        title={t('common.settings.breadcrumb.title')}
        showReset={!isDefault}
        onReset={reset}
        resetAriaLabel={t('common.settings.breadcrumb.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.breadcrumb.title')}
        aria-describedby='breadcrumb-description'
        className='flex w-full max-w-md flex-col'
      >
        {switches.map((item) => (
          <SwitchRow
            key={item.key}
            checked={item.checked}
            disabled={item.disabled}
            onCheckedChange={item.onChange}
            ariaLabel={item.label}
          >
            {item.label}
          </SwitchRow>
        ))}
        <ToggleRow
          label={t('common.settings.breadcrumb.style')}
          disabled={blockDisabled || !enabled}
        >
          {(
            [
              {
                value: 'normal',
                label: t('common.settings.breadcrumb.styleNormal'),
              },
              {
                value: 'background',
                label: t('common.settings.breadcrumb.styleBackground'),
              },
            ] as const
          ).map((option) => (
            <ToggleButton
              key={option.value}
              active={styleType === option.value}
              onClick={() => setStyleType(option.value)}
            >
              {option.label}
            </ToggleButton>
          ))}
        </ToggleRow>
      </div>
      <div id='breadcrumb-description' className='sr-only'>
        {t('common.settings.breadcrumb.description')}
      </div>
    </div>
  )
}

function TabbarConfig() {
  const {
    enabled,
    persist,
    visitHistory,
    maxCount,
    showIcon,
    showMore,
    showMaximize,
    showRefresh,
    wheelable,
    draggable,
    middleClickToClose,
    styleType,
    setEnabled,
    setPersist,
    setVisitHistory,
    setMaxCount,
    setShowIcon,
    setShowMore,
    setShowMaximize,
    setWheelable,
    setDraggable,
    setMiddleClickToClose,
    setStyleType,
    reset,
  } = useTabbarPreferenceStore()
  const { t } = useTranslation()

  const isDefault =
    enabled &&
    persist &&
    visitHistory &&
    maxCount === 0 &&
    showIcon &&
    showMore &&
    showMaximize &&
    showRefresh &&
    wheelable &&
    draggable &&
    !middleClickToClose &&
    styleType === 'chrome'

  const styleTypes = [
    {
      value: 'chrome',
      label: t('common.settings.tabbar.styleChrome'),
    },
    { value: 'plain', label: t('common.settings.tabbar.stylePlain') },
    { value: 'card', label: t('common.settings.tabbar.styleCard') },
    { value: 'brisk', label: t('common.settings.tabbar.styleBrisk') },
  ] as const

  const switches: Array<{
    key: string
    label: string
    checked: boolean
    onChange: (checked: boolean) => void
    tip?: string
  }> = [
    {
      key: 'enabled',
      label: t('common.settings.tabbar.enable'),
      checked: enabled,
      onChange: setEnabled,
    },
    {
      key: 'persist',
      label: t('common.settings.tabbar.persist'),
      checked: persist,
      onChange: setPersist,
    },
    {
      key: 'visitHistory',
      label: t('common.settings.tabbar.visitHistory'),
      checked: visitHistory,
      onChange: setVisitHistory,
      tip: t('common.settings.tabbar.visitHistoryTip'),
    },
    {
      key: 'draggable',
      label: t('common.settings.tabbar.draggable'),
      checked: draggable,
      onChange: setDraggable,
    },
    {
      key: 'wheelable',
      label: t('common.settings.tabbar.wheelable'),
      checked: wheelable,
      onChange: setWheelable,
      tip: t('common.settings.tabbar.wheelableTip'),
    },
    {
      key: 'middleClickToClose',
      label: t('common.settings.tabbar.middleClickToClose'),
      checked: middleClickToClose,
      onChange: setMiddleClickToClose,
    },
    {
      key: 'showIcon',
      label: t('common.settings.tabbar.showIcon'),
      checked: showIcon,
      onChange: setShowIcon,
    },
    {
      key: 'showMore',
      label: t('common.settings.tabbar.showMore'),
      checked: showMore,
      onChange: setShowMore,
    },
    {
      key: 'showMaximize',
      label: t('common.settings.tabbar.showMaximize'),
      checked: showMaximize,
      onChange: setShowMaximize,
    },
  ]

  const renderSwitch = (item: (typeof switches)[number]) => (
    <SwitchRow
      key={item.key}
      checked={item.checked}
      disabled={item.key !== 'enabled' && !enabled}
      onCheckedChange={item.onChange}
      ariaLabel={item.label}
      tip={item.tip}
      dataKey={item.key}
    >
      {item.label}
    </SwitchRow>
  )

  return (
    <div>
      <SectionTitle
        title={t('common.settings.tabbar.title')}
        showReset={!isDefault}
        onReset={reset}
        resetAriaLabel={t('common.settings.tabbar.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.tabbar.title')}
        aria-describedby='tabbar-description'
        className='flex w-full max-w-md flex-col'
      >
        {/* Row order follows vben's `preferences/blocks/layout/tabbar.vue`. */}
        {switches.slice(0, 3).map(renderSwitch)}
        <NumberFieldRow
          label={t('common.settings.tabbar.maxCount')}
          value={maxCount}
          onChange={setMaxCount}
          min={0}
          max={30}
          step={5}
          disabled={!enabled}
          ariaLabel={t('common.settings.tabbar.maxCount')}
          decreaseLabel={t('common.settings.tabbar.maxCountDecrease')}
          increaseLabel={t('common.settings.tabbar.maxCountIncrease')}
          tip={t('common.settings.tabbar.maxCountTip')}
          dataKey='maxCount'
        />
        {switches.slice(3, 6).map(renderSwitch)}
        {switches.slice(6).map(renderSwitch)}
        <SelectRow
          label={t('common.settings.tabbar.style')}
          value={styleType}
          onChange={setStyleType}
          items={styleTypes}
          ariaLabel={t('common.settings.tabbar.styleAria')}
          dataKey='styleType'
        />
      </div>
      <div id='tabbar-description' className='sr-only'>
        {t('common.settings.tabbar.description')}
      </div>
    </div>
  )
}

function ShortcutKeysConfig() {
  const { t } = useTranslation()
  const enabled = useShortcutKeysStore((state) => state.enabled)
  const globalSearch = useShortcutKeysStore((state) => state.globalSearch)
  const globalLogout = useShortcutKeysStore((state) => state.globalLogout)
  const globalLockScreen = useShortcutKeysStore(
    (state) => state.globalLockScreen
  )
  const globalEscape = useShortcutKeysStore((state) => state.globalEscape)
  const setEnabled = useShortcutKeysStore((state) => state.setEnabled)
  const setGlobalSearch = useShortcutKeysStore((state) => state.setGlobalSearch)
  const setGlobalLogout = useShortcutKeysStore((state) => state.setGlobalLogout)
  const setGlobalLockScreen = useShortcutKeysStore(
    (state) => state.setGlobalLockScreen
  )
  const globalPreferences = useShortcutKeysStore(
    (state) => state.globalPreferences
  )
  const setGlobalPreferences = useShortcutKeysStore(
    (state) => state.setGlobalPreferences
  )
  const setGlobalEscape = useShortcutKeysStore((state) => state.setGlobalEscape)
  const reset = useShortcutKeysStore((state) => state.reset)

  const isDefault =
    enabled === DEFAULT_SHORTCUT_KEYS_PREFERENCES.enabled &&
    globalSearch === DEFAULT_SHORTCUT_KEYS_PREFERENCES.globalSearch &&
    globalLogout === DEFAULT_SHORTCUT_KEYS_PREFERENCES.globalLogout &&
    globalLockScreen === DEFAULT_SHORTCUT_KEYS_PREFERENCES.globalLockScreen &&
    globalPreferences === DEFAULT_SHORTCUT_KEYS_PREFERENCES.globalPreferences &&
    globalEscape === DEFAULT_SHORTCUT_KEYS_PREFERENCES.globalEscape

  const shortcuts: Array<{
    key: string
    label: string
    keys: string
    checked: boolean
    onChange: (checked: boolean) => void
  }> = [
    {
      key: 'globalSearch',
      label: t('common.settings.shortcutKeys.search'),
      keys: '⌘/Ctrl K',
      checked: globalSearch,
      onChange: setGlobalSearch,
    },
    {
      key: 'globalLogout',
      label: t('common.settings.shortcutKeys.logout'),
      keys: '⌥/Alt Q',
      checked: globalLogout,
      onChange: setGlobalLogout,
    },
    {
      key: 'globalLockScreen',
      label: t('common.settings.shortcutKeys.lockScreen'),
      keys: '⌥/Alt L',
      checked: globalLockScreen,
      onChange: setGlobalLockScreen,
    },
    {
      key: 'globalPreferences',
      label: t('common.settings.shortcutKeys.preferences'),
      keys: '⌥/Alt P',
      checked: globalPreferences,
      onChange: setGlobalPreferences,
    },
    {
      key: 'globalEscape',
      label: t('common.settings.shortcutKeys.escape'),
      keys: 'Esc',
      checked: globalEscape,
      onChange: setGlobalEscape,
    },
  ]

  return (
    <div>
      <SectionTitle
        title={t('common.settings.shortcutKeys.title')}
        showReset={!isDefault}
        onReset={reset}
        resetAriaLabel={t('common.settings.shortcutKeys.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.shortcutKeys.title')}
        aria-describedby='shortcut-keys-description'
        className='flex w-full max-w-md flex-col'
      >
        <SwitchRow
          checked={enabled}
          onCheckedChange={setEnabled}
          ariaLabel={t('common.settings.shortcutKeys.enable')}
        >
          {t('common.settings.shortcutKeys.enable')}
        </SwitchRow>
        {shortcuts.map((item) => (
          <SwitchRow
            key={item.key}
            checked={item.checked}
            disabled={!enabled}
            onCheckedChange={item.onChange}
            ariaLabel={item.label}
            shortcut={
              <kbd className='rounded border bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground'>
                {item.keys}
              </kbd>
            }
          >
            {item.label}
          </SwitchRow>
        ))}
      </div>
      <div id='shortcut-keys-description' className='sr-only'>
        {t('common.settings.shortcutKeys.description')}
      </div>
    </div>
  )
}

function AnimationConfig() {
  const {
    enabled,
    loading,
    progress,
    name,
    setEnabled,
    setLoading,
    setProgress,
    setName,
    reset,
  } = useTransitionStore()
  const { t } = useTranslation()

  const isDefault =
    enabled === DEFAULT_TRANSITION_PREFERENCES.enabled &&
    loading === DEFAULT_TRANSITION_PREFERENCES.loading &&
    progress === DEFAULT_TRANSITION_PREFERENCES.progress &&
    name === DEFAULT_TRANSITION_PREFERENCES.name

  const switches: Array<{
    key: string
    label: string
    checked: boolean
    onChange: (checked: boolean) => void
  }> = [
    {
      key: 'progress',
      label: t('common.settings.animation.progress'),
      checked: progress,
      onChange: setProgress,
    },
    {
      key: 'loading',
      label: t('common.settings.animation.loading'),
      checked: loading,
      onChange: setLoading,
    },
    {
      key: 'enabled',
      label: t('common.settings.animation.transition'),
      checked: enabled,
      onChange: setEnabled,
    },
  ]

  const transitionOptions = [
    { value: 'fade', label: t('common.settings.animation.fade') },
    { value: 'fade-slide', label: t('common.settings.animation.fadeSlide') },
    { value: 'fade-up', label: t('common.settings.animation.fadeUp') },
    { value: 'fade-down', label: t('common.settings.animation.fadeDown') },
  ] as const

  return (
    <div>
      <SectionTitle
        title={t('common.settings.animation.title')}
        showReset={!isDefault}
        onReset={reset}
        resetAriaLabel={t('common.settings.animation.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.animation.title')}
        aria-describedby='animation-description'
        className='flex w-full max-w-md flex-col'
      >
        {switches.map((item) => (
          <SwitchRow
            key={item.key}
            checked={item.checked}
            onCheckedChange={item.onChange}
            ariaLabel={item.label}
          >
            {item.label}
          </SwitchRow>
        ))}
        {enabled && (
          // vben's animation preset strip: `.outline-box p-2` cards holding a
          // full `bg-primary` box that plays the named transition on loop.
          <div className='mt-3 mb-2 flex justify-between gap-3 px-2'>
            {transitionOptions.map((option) => (
              <button
                key={option.value}
                type='button'
                aria-pressed={name === option.value}
                aria-label={option.label}
                onClick={() => setName(option.value)}
                className={cn(
                  'relative cursor-pointer rounded-md p-2 outline-none',
                  'outline-1 outline-border',
                  'after:pointer-events-none after:absolute after:inset-0 after:rounded-md',
                  'after:opacity-0 after:outline-2 after:outline-primary',
                  'after:transition-all after:duration-300 after:content-[""]',
                  'hover:after:opacity-100',
                  name === option.value &&
                    'outline-2 outline-primary after:hidden'
                )}
              >
                <span
                  className={cn(
                    'block h-10 w-12 rounded-md bg-primary',
                    `transition-preview-${option.value}`
                  )}
                  aria-hidden='true'
                />
              </button>
            ))}
          </div>
        )}
      </div>
      <div id='animation-description' className='sr-only'>
        {t('common.settings.animation.description')}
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

function TimezoneConfig() {
  const { t } = useTranslation()
  const timezone = useTimezoneStore((state) => state.timezone)
  const setTimezone = useTimezoneStore((state) => state.setTimezone)
  const reset = useTimezoneStore((state) => state.reset)

  const defaultTimezone = getSystemTimezone()
  const selectedLabel =
    TIMEZONE_OPTIONS.find((option) => option.value === timezone)?.label ??
    timezone

  return (
    <div>
      <SectionTitle
        title={t('common.settings.timezone.title')}
        showReset={timezone !== defaultTimezone}
        onReset={reset}
        resetAriaLabel={t('common.settings.timezone.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.timezone.title')}
        aria-describedby='timezone-description'
        className='flex w-full max-w-md flex-col'
      >
        <PreferenceRow
          control={
            <Select
              value={timezone}
              onValueChange={(value) => {
                if (value) setTimezone(value)
              }}
            >
              <SelectTrigger
                className='h-8 w-[165px]'
                aria-label={t('common.settings.timezone.selectAria')}
              >
                <SelectValue>
                  {/* vben shows the bare IANA zone in the trigger; the option
                      list keeps the GMT offset suffix. */}
                  {selectedLabel.replace(/\(.*\)$/, '')}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {TIMEZONE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          }
        >
          {t('common.settings.timezone.title')}
        </PreferenceRow>
      </div>
      <div id='timezone-description' className='sr-only'>
        {t('common.settings.timezone.description')}
      </div>
    </div>
  )
}

function DynamicTitleConfig() {
  const dynamicTitle = useAppPreferenceStore((state) => state.dynamicTitle)
  const setDynamicTitle = useAppPreferenceStore(
    (state) => state.setDynamicTitle
  )
  const { t } = useTranslation()

  return (
    <div>
      <SectionTitle
        title={t('common.settings.dynamicTitle.title')}
        showReset={dynamicTitle !== DEFAULT_APP_PREFERENCES.dynamicTitle}
        onReset={() => setDynamicTitle(DEFAULT_APP_PREFERENCES.dynamicTitle)}
        resetAriaLabel={t('common.settings.dynamicTitle.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.dynamicTitle.title')}
        aria-describedby='dynamic-title-description'
        className='flex w-full max-w-md flex-col'
      >
        <SwitchRow
          checked={dynamicTitle}
          onCheckedChange={setDynamicTitle}
          ariaLabel={t('common.settings.dynamicTitle.toggle')}
        >
          {t('common.settings.dynamicTitle.toggle')}
        </SwitchRow>
      </div>
      <div id='dynamic-title-description' className='sr-only'>
        {t('common.settings.dynamicTitle.description')}
      </div>
    </div>
  )
}

function WatermarkConfig() {
  const { t } = useTranslation()
  const enabled = useWatermarkStore((state) => state.enabled)
  const content = useWatermarkStore((state) => state.content)
  const setEnabled = useWatermarkStore((state) => state.setEnabled)
  const setContent = useWatermarkStore((state) => state.setContent)
  const reset = useWatermarkStore((state) => state.reset)

  return (
    <div>
      <SectionTitle
        title={t('common.settings.watermark.title')}
        showReset={enabled || content !== ''}
        onReset={reset}
        resetAriaLabel={t('common.settings.watermark.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.watermark.title')}
        aria-describedby='watermark-description'
        className='flex w-full max-w-md flex-col'
      >
        <SwitchRow
          checked={enabled}
          onCheckedChange={(checked) => {
            setEnabled(checked)
            // vben clears the watermark text as soon as it is turned off.
            if (!checked) setContent('')
          }}
          ariaLabel={t('common.settings.watermark.toggle')}
        >
          {t('common.settings.watermark.toggle')}
        </SwitchRow>
        {enabled && (
          <InputRow
            label={t('common.settings.watermark.content')}
            value={content}
            placeholder={t('common.settings.watermark.contentPlaceholder')}
            onChange={setContent}
          />
        )}
      </div>
      <div id='watermark-description' className='sr-only'>
        {t('common.settings.watermark.description')}
      </div>
    </div>
  )
}

function CheckUpdatesConfig() {
  const enableCheckUpdates = useAppPreferenceStore(
    (state) => state.enableCheckUpdates
  )
  const setEnableCheckUpdates = useAppPreferenceStore(
    (state) => state.setEnableCheckUpdates
  )
  const { t } = useTranslation()

  return (
    <div>
      <SectionTitle
        title={t('common.settings.checkUpdates.title')}
        showReset={
          enableCheckUpdates !== DEFAULT_APP_PREFERENCES.enableCheckUpdates
        }
        onReset={() =>
          setEnableCheckUpdates(DEFAULT_APP_PREFERENCES.enableCheckUpdates)
        }
        resetAriaLabel={t('common.settings.checkUpdates.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.checkUpdates.title')}
        aria-describedby='check-updates-description'
        className='flex w-full max-w-md flex-col'
      >
        <SwitchRow
          checked={enableCheckUpdates}
          onCheckedChange={setEnableCheckUpdates}
          ariaLabel={t('common.settings.checkUpdates.toggle')}
        >
          {t('common.settings.checkUpdates.toggle')}
        </SwitchRow>
      </div>
      <div id='check-updates-description' className='sr-only'>
        {t('common.settings.checkUpdates.description')}
      </div>
    </div>
  )
}

function CopyPreferencesConfig() {
  const enableCopyPreferences = useAppPreferenceStore(
    (state) => state.enableCopyPreferences
  )
  const setEnableCopyPreferences = useAppPreferenceStore(
    (state) => state.setEnableCopyPreferences
  )
  const { t } = useTranslation()

  return (
    <div>
      <SectionTitle
        title={t('common.settings.copyPreferencesToggle.title')}
        showReset={
          enableCopyPreferences !==
          DEFAULT_APP_PREFERENCES.enableCopyPreferences
        }
        onReset={() =>
          setEnableCopyPreferences(
            DEFAULT_APP_PREFERENCES.enableCopyPreferences
          )
        }
        resetAriaLabel={t('common.settings.copyPreferencesToggle.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.copyPreferencesToggle.title')}
        aria-describedby='copy-preferences-description'
        className='flex w-full max-w-md flex-col'
      >
        <SwitchRow
          checked={enableCopyPreferences}
          onCheckedChange={setEnableCopyPreferences}
          ariaLabel={t('common.settings.copyPreferencesToggle.toggle')}
        >
          {t('common.settings.copyPreferencesToggle.toggle')}
        </SwitchRow>
      </div>
      <div id='copy-preferences-description' className='sr-only'>
        {t('common.settings.copyPreferencesToggle.description')}
      </div>
    </div>
  )
}

function AccessModeConfig() {
  const accessMode = useAppPreferenceStore((state) => state.accessMode)
  const setAccessMode = useAppPreferenceStore((state) => state.setAccessMode)
  const { t } = useTranslation()

  const modes = [
    {
      value: 'frontend',
      label: t('common.settings.accessMode.frontend'),
    },
    {
      value: 'backend',
      label: t('common.settings.accessMode.backend'),
    },
    {
      value: 'mixed',
      label: t('common.settings.accessMode.mixed'),
    },
  ] as const

  return (
    <div>
      <SectionTitle
        title={t('common.settings.accessMode.title')}
        showReset={accessMode !== DEFAULT_APP_PREFERENCES.accessMode}
        onReset={() => setAccessMode(DEFAULT_APP_PREFERENCES.accessMode)}
        resetAriaLabel={t('common.settings.accessMode.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.accessMode.title')}
        aria-describedby='access-mode-description'
        className='flex w-full max-w-md flex-col'
      >
        <ToggleRow label={t('common.settings.accessMode.label')}>
          {modes.map((option) => (
            <ToggleButton
              key={option.value}
              active={accessMode === option.value}
              onClick={() => setAccessMode(option.value)}
              ariaLabel={option.label}
            >
              {option.label}
            </ToggleButton>
          ))}
        </ToggleRow>
      </div>
      <div id='access-mode-description' className='sr-only'>
        {t('common.settings.accessMode.description')}
      </div>
    </div>
  )
}

function LoginExpiredConfig() {
  const loginExpiredMode = useAppPreferenceStore(
    (state) => state.loginExpiredMode
  )
  const setLoginExpiredMode = useAppPreferenceStore(
    (state) => state.setLoginExpiredMode
  )
  const { t } = useTranslation()

  const modes = [
    {
      value: 'page',
      label: t('common.settings.loginExpiredMode.page'),
    },
    {
      value: 'modal',
      label: t('common.settings.loginExpiredMode.modal'),
    },
  ] as const

  return (
    <div>
      <SectionTitle
        title={t('common.settings.loginExpiredMode.title')}
        showReset={
          loginExpiredMode !== DEFAULT_APP_PREFERENCES.loginExpiredMode
        }
        onReset={() =>
          setLoginExpiredMode(DEFAULT_APP_PREFERENCES.loginExpiredMode)
        }
        resetAriaLabel={t('common.settings.loginExpiredMode.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.loginExpiredMode.title')}
        aria-describedby='login-expired-mode-description'
        className='flex w-full max-w-md flex-col'
      >
        <ToggleRow label={t('common.settings.loginExpiredMode.label')}>
          {modes.map((option) => (
            <ToggleButton
              key={option.value}
              active={loginExpiredMode === option.value}
              onClick={() => setLoginExpiredMode(option.value)}
              ariaLabel={option.label}
            >
              {option.label}
            </ToggleButton>
          ))}
        </ToggleRow>
      </div>
      <div id='login-expired-mode-description' className='sr-only'>
        {t('common.settings.loginExpiredMode.description')}
      </div>
    </div>
  )
}

function PreferencesVisibilityConfig() {
  const enablePreferences = useAppPreferenceStore(
    (state) => state.enablePreferences
  )
  const setEnablePreferences = useAppPreferenceStore(
    (state) => state.setEnablePreferences
  )
  const { t } = useTranslation()

  return (
    <div>
      <SectionTitle
        title={t('common.settings.enablePreferences.title')}
        showReset={
          enablePreferences !== DEFAULT_APP_PREFERENCES.enablePreferences
        }
        onReset={() =>
          setEnablePreferences(DEFAULT_APP_PREFERENCES.enablePreferences)
        }
        resetAriaLabel={t('common.settings.enablePreferences.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.enablePreferences.title')}
        aria-describedby='enable-preferences-description'
        className='flex w-full max-w-md flex-col'
      >
        <SwitchRow
          checked={enablePreferences}
          onCheckedChange={setEnablePreferences}
          ariaLabel={t('common.settings.enablePreferences.toggle')}
          tip={t('common.settings.enablePreferences.tip')}
        >
          {t('common.settings.enablePreferences.toggle')}
        </SwitchRow>
      </div>
      <div id='enable-preferences-description' className='sr-only'>
        {t('common.settings.enablePreferences.description')}
      </div>
    </div>
  )
}

function RefreshTokenConfig() {
  const enableRefreshToken = useAppPreferenceStore(
    (state) => state.enableRefreshToken
  )
  const setEnableRefreshToken = useAppPreferenceStore(
    (state) => state.setEnableRefreshToken
  )
  const { t } = useTranslation()

  return (
    <div>
      <SectionTitle
        title={t('common.settings.enableRefreshToken.title')}
        showReset={
          enableRefreshToken !== DEFAULT_APP_PREFERENCES.enableRefreshToken
        }
        onReset={() =>
          setEnableRefreshToken(DEFAULT_APP_PREFERENCES.enableRefreshToken)
        }
        resetAriaLabel={t('common.settings.enableRefreshToken.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.enableRefreshToken.title')}
        aria-describedby='enable-refresh-token-description'
        className='flex w-full max-w-md flex-col'
      >
        <SwitchRow
          checked={enableRefreshToken}
          onCheckedChange={setEnableRefreshToken}
          ariaLabel={t('common.settings.enableRefreshToken.toggle')}
          tip={t('common.settings.enableRefreshToken.tip')}
        >
          {t('common.settings.enableRefreshToken.toggle')}
        </SwitchRow>
      </div>
      <div id='enable-refresh-token-description' className='sr-only'>
        {t('common.settings.enableRefreshToken.description')}
      </div>
    </div>
  )
}

function ZIndexConfig() {
  const zIndex = useAppPreferenceStore((state) => state.zIndex)
  const setZIndex = useAppPreferenceStore((state) => state.setZIndex)
  const { t } = useTranslation()

  return (
    <div>
      <SectionTitle
        title={t('common.settings.zIndex.title')}
        showReset={zIndex !== DEFAULT_APP_PREFERENCES.zIndex}
        onReset={() => setZIndex(DEFAULT_APP_PREFERENCES.zIndex)}
        resetAriaLabel={t('common.settings.zIndex.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.zIndex.title')}
        aria-describedby='z-index-description'
        className='flex w-full max-w-md flex-col'
      >
        <NumberFieldRow
          label={t('common.settings.zIndex.base')}
          value={zIndex}
          onChange={setZIndex}
          min={0}
          max={3000}
          step={10}
          ariaLabel={t('common.settings.zIndex.base')}
          decreaseLabel={t('common.settings.zIndex.decrease')}
          increaseLabel={t('common.settings.zIndex.increase')}
          tip={t('common.settings.zIndex.tip')}
          dataKey='z-index'
        />
      </div>
      <div id='z-index-description' className='sr-only'>
        {t('common.settings.zIndex.description')}
      </div>
    </div>
  )
}

function FooterConfig() {
  const {
    defaultFooterEnabled,
    footerEnabled,
    setFooterEnabled,
    defaultFooterFixed,
    footerFixed,
    setFooterFixed,
  } = useLayout()
  const { t } = useTranslation()

  const isDefault =
    footerEnabled === defaultFooterEnabled && footerFixed === defaultFooterFixed

  return (
    <div>
      <SectionTitle
        title={t('common.settings.footer.title')}
        showReset={!isDefault}
        onReset={() => {
          setFooterEnabled(defaultFooterEnabled)
          setFooterFixed(defaultFooterFixed)
        }}
        resetAriaLabel={t('common.settings.footer.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.footer.title')}
        aria-describedby='footer-description'
        className='flex w-full max-w-md flex-col'
      >
        <SwitchRow
          checked={footerEnabled}
          onCheckedChange={setFooterEnabled}
          ariaLabel={t('common.settings.footer.visible')}
        >
          {t('common.settings.footer.visible')}
        </SwitchRow>
        <SwitchRow
          checked={footerFixed}
          onCheckedChange={setFooterFixed}
          ariaLabel={t('common.settings.footer.fixed')}
          disabled={!footerEnabled}
        >
          {t('common.settings.footer.fixed')}
        </SwitchRow>
      </div>
      <div id='footer-description' className='sr-only'>
        {t('common.settings.footer.description')}
      </div>
    </div>
  )
}

function CopyrightConfig() {
  const enabled = useCopyrightStore((state) => state.enabled)
  const companyName = useCopyrightStore((state) => state.companyName)
  const companySiteLink = useCopyrightStore((state) => state.companySiteLink)
  const date = useCopyrightStore((state) => state.date)
  const icp = useCopyrightStore((state) => state.icp)
  const icpLink = useCopyrightStore((state) => state.icpLink)
  const setEnabled = useCopyrightStore((state) => state.setEnabled)
  const setCompanyName = useCopyrightStore((state) => state.setCompanyName)
  const setCompanySiteLink = useCopyrightStore(
    (state) => state.setCompanySiteLink
  )
  const setDate = useCopyrightStore((state) => state.setDate)
  const setIcp = useCopyrightStore((state) => state.setIcp)
  const setIcpLink = useCopyrightStore((state) => state.setIcpLink)
  const reset = useCopyrightStore((state) => state.reset)
  const { footerEnabled } = useLayout()
  const { t } = useTranslation()

  const isDefault =
    enabled === DEFAULT_COPYRIGHT.enabled &&
    companyName === DEFAULT_COPYRIGHT.companyName &&
    companySiteLink === DEFAULT_COPYRIGHT.companySiteLink &&
    date === DEFAULT_COPYRIGHT.date &&
    icp === DEFAULT_COPYRIGHT.icp &&
    icpLink === DEFAULT_COPYRIGHT.icpLink

  const fieldsDisabled = !footerEnabled || !enabled

  const fields: Array<{
    key: string
    label: string
    value: string
    onChange: (value: string) => void
  }> = [
    {
      key: 'companyName',
      label: t('common.settings.copyright.companyName'),
      value: companyName,
      onChange: setCompanyName,
    },
    {
      key: 'companySiteLink',
      label: t('common.settings.copyright.companySiteLink'),
      value: companySiteLink,
      onChange: setCompanySiteLink,
    },
    {
      key: 'date',
      label: t('common.settings.copyright.date'),
      value: date,
      onChange: setDate,
    },
    {
      key: 'icp',
      label: t('common.settings.copyright.icp'),
      value: icp,
      onChange: setIcp,
    },
    {
      key: 'icpLink',
      label: t('common.settings.copyright.icpLink'),
      value: icpLink,
      onChange: setIcpLink,
    },
  ]

  return (
    <div>
      <SectionTitle
        title={t('common.settings.copyright.title')}
        showReset={!isDefault}
        onReset={reset}
        resetAriaLabel={t('common.settings.copyright.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.copyright.title')}
        aria-describedby='copyright-description'
        className='flex w-full max-w-md flex-col'
      >
        <SwitchRow
          checked={enabled}
          onCheckedChange={setEnabled}
          ariaLabel={t('common.settings.copyright.enable')}
          disabled={!footerEnabled}
        >
          {t('common.settings.copyright.enable')}
        </SwitchRow>
        {fields.map((field) => (
          <InputRow
            key={field.key}
            label={field.label}
            value={field.value}
            disabled={fieldsDisabled}
            onChange={field.onChange}
          />
        ))}
      </div>
      <div id='copyright-description' className='sr-only'>
        {t('common.settings.copyright.description')}
      </div>
    </div>
  )
}

/** Header widget keys mapped to their locale label. Matches vben `widget.order`. */
const WIDGET_LABELS: Record<WidgetKey, string> = {
  globalSearch: 'common.settings.widget.globalSearch',
  preferences: 'common.settings.widget.preferences',
  themeToggle: 'common.settings.widget.themeToggle',
  languageToggle: 'common.settings.widget.languageToggle',
  timezone: 'common.settings.widget.timezone',
  fullscreen: 'common.settings.widget.fullscreen',
  refresh: 'common.settings.widget.refresh',
  notification: 'common.settings.widget.notification',
  lockScreenBtn: 'common.settings.widget.lockScreen',
  logoutBtn: 'common.settings.widget.logout',
}

type WidgetPositionOption = { value: WidgetPosition; label: string }

/**
 * vben's `draggable-list.vue` renders the position picker as a preference
 * `Select` inside each draggable row (label on the left, 165px select on the
 * right), not as a button group.
 */
function WidgetPositionSelect({
  name,
  value,
  items,
  onChange,
}: {
  name: string
  value: WidgetPosition
  items: ReadonlyArray<WidgetPositionOption>
  onChange: (value: WidgetPosition) => void
}) {
  return (
    <Select
      value={value}
      onValueChange={(next) => {
        if (next) onChange(next as WidgetPosition)
      }}
    >
      <SelectTrigger
        className='h-8 w-[165px] shrink-0'
        aria-label={name}
        data-slot='widget-position-select'
      >
        <SelectValue>
          {items.find((item) => item.value === value)?.label}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function WidgetConfig() {
  const order = useWidgetPreferenceStore((state) => state.order)
  const position = useWidgetPreferenceStore((state) => state.position)
  const setPosition = useWidgetPreferenceStore((state) => state.setPosition)
  const setOrder = useWidgetPreferenceStore((state) => state.setOrder)
  const reset = useWidgetPreferenceStore((state) => state.reset)
  const [draggingKey, setDraggingKey] = useState<WidgetKey | null>(null)
  // vben's sortable list only starts a drag from its `.drag-handle`.
  const [dragEnabledKey, setDragEnabledKey] = useState<WidgetKey | null>(null)
  const { t } = useTranslation()

  const defaultPositions: WidgetPositionOption[] = [
    { value: 'header', label: t('common.settings.widget.positionHeader') },
    {
      value: 'user-dropdown',
      label: t('common.settings.widget.positionUserDropdown'),
    },
    { value: 'none', label: t('common.settings.widget.positionHidden') },
  ]

  // The preferences button additionally supports vben's `auto` / `fixed`
  // positions, rendering it as a floating button on the right edge.
  const preferencesPositions: WidgetPositionOption[] = [
    { value: 'auto', label: t('common.settings.widget.positionAuto') },
    { value: 'fixed', label: t('common.settings.widget.positionFixed') },
    ...defaultPositions,
  ]

  const isDefault =
    order.join(',') === DEFAULT_WIDGET_PREFERENCES.order.join(',') &&
    (Object.keys(DEFAULT_WIDGET_PREFERENCES.position) as WidgetKey[]).every(
      (key) => position[key] === DEFAULT_WIDGET_PREFERENCES.position[key]
    )

  const optionsFor = (key: WidgetKey) =>
    key === 'preferences' ? preferencesPositions : defaultPositions

  // vben splits the list in two: everything that is rendered can be reordered,
  // while hidden widgets are listed below under a "hidden" heading and are
  // appended to `widget.order`.
  const visibleKeys = order.filter((key) => position[key] !== 'none')
  const hiddenKeys = order.filter((key) => position[key] === 'none')

  const handlePositionChange = (key: WidgetKey, next: WidgetPosition) => {
    const nextPosition = { ...position, [key]: next }
    setPosition(key, next)
    // vben re-sorts after every change: visible first (keeping their current
    // relative order), hidden appended.
    setOrder([
      ...order.filter((item) => nextPosition[item] !== 'none'),
      ...order.filter((item) => nextPosition[item] === 'none'),
    ])
  }

  const handleDrop = (targetKey: WidgetKey) => {
    if (draggingKey && draggingKey !== targetKey) {
      const nextVisible = [...visibleKeys]
      const from = nextVisible.indexOf(draggingKey)
      const to = nextVisible.indexOf(targetKey)
      if (from !== -1 && to !== -1) {
        nextVisible.splice(from, 1)
        nextVisible.splice(to, 0, draggingKey)
        setOrder([...nextVisible, ...hiddenKeys])
      }
    }
    setDraggingKey(null)
    setDragEnabledKey(null)
  }

  return (
    <div>
      <SectionTitle
        title={t('common.settings.widget.title')}
        showReset={!isDefault}
        onReset={reset}
        resetAriaLabel={t('common.settings.widget.resetAria')}
      />
      <div
        role='group'
        aria-label={t('common.settings.widget.title')}
        aria-describedby='widget-description'
        className='flex w-full max-w-md flex-col'
      >
        <div data-slot='widget-draggable-list' className='space-y-1'>
          {visibleKeys.map((key) => {
            const label = t(WIDGET_LABELS[key])
            return (
              <div
                key={key}
                data-key={key}
                data-dragging={draggingKey === key || undefined}
                draggable={dragEnabledKey === key}
                className={cn(
                  'flex items-center rounded-md bg-accent pl-2',
                  draggingKey === key && 'opacity-60'
                )}
                onDragStart={(event) => {
                  setDraggingKey(key)
                  event.dataTransfer.effectAllowed = 'move'
                  event.dataTransfer.setData('text/plain', key)
                }}
                onDragOver={(event) => {
                  if (draggingKey && draggingKey !== key) {
                    event.preventDefault()
                    event.dataTransfer.dropEffect = 'move'
                  }
                }}
                onDrop={(event) => {
                  event.preventDefault()
                  handleDrop(key)
                }}
                onDragEnd={() => {
                  setDraggingKey(null)
                  setDragEnabledKey(null)
                }}
              >
                {/* vben pins `handle: '.drag-handle'` on its sortable list, so
                    only the grip may start a drag. */}
                <GripVertical
                  aria-hidden='true'
                  data-slot='widget-drag-handle'
                  className='size-4 shrink-0 cursor-grab text-muted-foreground active:cursor-grabbing'
                  onPointerDown={() => setDragEnabledKey(key)}
                  onPointerUp={() => setDragEnabledKey(null)}
                  onPointerCancel={() => setDragEnabledKey(null)}
                />
                <div className='my-1 flex w-full min-w-0 items-center justify-between gap-2 rounded-md px-2 py-1'>
                  <span className='min-w-0 truncate text-sm'>{label}</span>
                  <WidgetPositionSelect
                    name={label}
                    value={position[key]}
                    items={optionsFor(key)}
                    onChange={(next) => handlePositionChange(key, next)}
                  />
                </div>
              </div>
            )
          })}
        </div>
        {hiddenKeys.length > 0 && (
          <div data-slot='widget-hidden-list' className='pt-2'>
            <div className='mb-1 text-xs font-medium text-muted-foreground'>
              {t('common.settings.widget.hiddenGroup')}
            </div>
            {hiddenKeys.map((key) => {
              const label = t(WIDGET_LABELS[key])
              return (
                <div
                  key={key}
                  data-key={key}
                  className='flex items-center rounded-md'
                >
                  <div className='my-1 flex w-full min-w-0 items-center justify-between gap-2 rounded-md px-2 py-1'>
                    <span className='min-w-0 truncate text-sm text-muted-foreground line-through decoration-dotted'>
                      {label}
                    </span>
                    <WidgetPositionSelect
                      name={label}
                      value={position[key]}
                      items={optionsFor(key)}
                      onChange={(next) => handlePositionChange(key, next)}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
      <div id='widget-description' className='sr-only'>
        {t('common.settings.widget.description')}
      </div>
    </div>
  )
}
