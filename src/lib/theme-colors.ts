/**
 * Built-in theme color presets, ported 1:1 from vue-vben-admin
 * (`packages/@core/preferences/src/constants.ts`).
 */
export type ThemeColorPresetType =
  | 'default'
  | 'violet'
  | 'pink'
  | 'yellow'
  | 'sky-blue'
  | 'green'
  | 'zinc'
  | 'deep-green'
  | 'deep-blue'
  | 'orange'
  | 'rose'
  | 'neutral'
  | 'slate'
  | 'gray'

export type ThemeColorType = ThemeColorPresetType | 'custom'

/** The app keeps its own look until the user picks a color preset. */
export type PrimaryColor = ThemeColorType | 'none'

export type ThemeColorPreset = {
  type: ThemeColorType
  /** Preview swatch color. Custom presets use the user-picked color instead. */
  swatch: string
  light: string
  lightForeground: string
  dark: string
  darkForeground: string
}

const LIGHT_FOREGROUND = 'hsl(0 0% 100%)'
const DARK_FOREGROUND = 'hsl(240 6% 10%)'

export const THEME_COLOR_PRESETS: ThemeColorPreset[] = [
  {
    type: 'default',
    swatch: 'hsl(212 100% 45%)',
    light: 'hsl(212 100% 45%)',
    lightForeground: LIGHT_FOREGROUND,
    dark: 'hsl(212 100% 45%)',
    darkForeground: LIGHT_FOREGROUND,
  },
  {
    type: 'violet',
    swatch: 'hsl(245 82% 67%)',
    light: 'hsl(245 82% 67%)',
    lightForeground: LIGHT_FOREGROUND,
    dark: 'hsl(245 82% 67%)',
    darkForeground: LIGHT_FOREGROUND,
  },
  {
    type: 'pink',
    swatch: 'hsl(347 77% 60%)',
    light: 'hsl(347 77% 60%)',
    lightForeground: LIGHT_FOREGROUND,
    dark: 'hsl(347 77% 60%)',
    darkForeground: LIGHT_FOREGROUND,
  },
  {
    type: 'yellow',
    swatch: 'hsl(42 84% 61%)',
    light: 'hsl(42 84% 61%)',
    lightForeground: DARK_FOREGROUND,
    dark: 'hsl(42 84% 61%)',
    darkForeground: DARK_FOREGROUND,
  },
  {
    type: 'sky-blue',
    swatch: 'hsl(231 98% 65%)',
    light: 'hsl(231 98% 65%)',
    lightForeground: LIGHT_FOREGROUND,
    dark: 'hsl(231 98% 65%)',
    darkForeground: LIGHT_FOREGROUND,
  },
  {
    type: 'green',
    swatch: 'hsl(161 90% 43%)',
    light: 'hsl(161 90% 43%)',
    lightForeground: LIGHT_FOREGROUND,
    dark: 'hsl(161 90% 43%)',
    darkForeground: LIGHT_FOREGROUND,
  },
  {
    type: 'zinc',
    swatch: 'hsl(240 5% 26%)',
    light: 'hsl(240 5% 26%)',
    lightForeground: LIGHT_FOREGROUND,
    dark: 'hsl(0 0% 98%)',
    darkForeground: DARK_FOREGROUND,
  },
  {
    type: 'deep-green',
    swatch: 'hsl(181 84% 32%)',
    light: 'hsl(181 84% 32%)',
    lightForeground: LIGHT_FOREGROUND,
    dark: 'hsl(181 84% 32%)',
    darkForeground: LIGHT_FOREGROUND,
  },
  {
    type: 'deep-blue',
    swatch: 'hsl(211 91% 39%)',
    light: 'hsl(211 91% 39%)',
    lightForeground: LIGHT_FOREGROUND,
    dark: 'hsl(211 91% 39%)',
    darkForeground: LIGHT_FOREGROUND,
  },
  {
    type: 'orange',
    swatch: 'hsl(18 89% 40%)',
    light: 'hsl(18 89% 40%)',
    lightForeground: LIGHT_FOREGROUND,
    dark: 'hsl(18 89% 40%)',
    darkForeground: LIGHT_FOREGROUND,
  },
  {
    type: 'rose',
    swatch: 'hsl(0 75% 42%)',
    light: 'hsl(0 75% 42%)',
    lightForeground: LIGHT_FOREGROUND,
    dark: 'hsl(0 75% 42%)',
    darkForeground: LIGHT_FOREGROUND,
  },
  {
    type: 'neutral',
    swatch: 'hsl(0 0% 25%)',
    light: 'hsl(0 0% 25%)',
    lightForeground: LIGHT_FOREGROUND,
    dark: 'hsl(0 0% 98%)',
    darkForeground: DARK_FOREGROUND,
  },
  {
    type: 'slate',
    swatch: 'hsl(215 25% 27%)',
    light: 'hsl(215 25% 27%)',
    lightForeground: LIGHT_FOREGROUND,
    dark: 'hsl(0 0% 98%)',
    darkForeground: DARK_FOREGROUND,
  },
  {
    type: 'gray',
    swatch: 'hsl(217 19% 27%)',
    light: 'hsl(217 19% 27%)',
    lightForeground: LIGHT_FOREGROUND,
    dark: 'hsl(0 0% 98%)',
    darkForeground: DARK_FOREGROUND,
  },
  {
    type: 'custom',
    swatch: '',
    light: '',
    lightForeground: LIGHT_FOREGROUND,
    dark: '',
    darkForeground: LIGHT_FOREGROUND,
  },
]

/** Radius options in rem, mirroring the vben preferences drawer. */
export const RADIUS_OPTIONS = ['0', '0.25', '0.5', '0.75', '1'] as const

export type RadiusOption = (typeof RADIUS_OPTIONS)[number]

/** Font size range in px, mirroring vben's `preferences.theme.fontSize`. */
export const FONT_SIZE_MIN = 15
export const FONT_SIZE_MAX = 22
export const DEFAULT_FONT_SIZE = 16

export const DEFAULT_CUSTOM_COLOR = '#2563eb'

export function isThemeColorType(
  value: string | undefined
): value is ThemeColorType {
  return THEME_COLOR_PRESETS.some((preset) => preset.type === value)
}

export function isRadiusOption(
  value: string | undefined
): value is RadiusOption {
  return RADIUS_OPTIONS.includes(value as RadiusOption)
}

export function isFontSize(value: number | undefined): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= FONT_SIZE_MIN &&
    value <= FONT_SIZE_MAX
  )
}

function normalizeHexColor(hex: string): string | null {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  return match ? `#${match[1].toLowerCase()}` : null
}

/** Convert a `#rrggbb` color into an `hsl()` CSS value. */
export function hexToHsl(hex: string): string | null {
  const normalized = normalizeHexColor(hex)
  if (!normalized) return null

  const r = parseInt(normalized.slice(1, 3), 16) / 255
  const g = parseInt(normalized.slice(3, 5), 16) / 255
  const b = parseInt(normalized.slice(5, 7), 16) / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const lightness = (max + min) / 2
  let hue = 0
  let saturation = 0

  if (max !== min) {
    const delta = max - min
    saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min)

    if (max === r) hue = (g - b) / delta + (g < b ? 6 : 0)
    else if (max === g) hue = (b - r) / delta + 2
    else hue = (r - g) / delta + 4

    hue *= 60
  }

  return `hsl(${Math.round(hue)} ${Math.round(saturation * 100)}% ${Math.round(
    lightness * 100
  )}%)`
}

/** Pick a readable foreground for a custom color using WCAG luminance. */
export function getContrastForeground(hex: string): string {
  const normalized = normalizeHexColor(hex)
  if (!normalized) return LIGHT_FOREGROUND

  const channels = [1, 3, 5].map((offset) => {
    const value = parseInt(normalized.slice(offset, offset + 2), 16) / 255
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })

  const luminance =
    channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722

  return luminance > 0.4 ? DARK_FOREGROUND : LIGHT_FOREGROUND
}
