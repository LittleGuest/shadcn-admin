import { createContext, useContext, useEffect, useState } from 'react'
import {
  buildPrimaryColorVariables,
  hslToHex,
  PRIMARY_PALETTE_VARIABLES,
} from '@/lib/color-palette'
import { getCookie, setCookie, removeCookie } from '@/lib/cookies'
import {
  getContrastForeground,
  isFontSize,
  isRadiusOption,
  isThemeColorType,
  THEME_COLOR_PRESETS,
  DEFAULT_CUSTOM_COLOR,
  DEFAULT_FONT_SIZE,
  FONT_SIZE_MAX,
  FONT_SIZE_MIN,
  type PrimaryColor,
  type RadiusOption,
  type ThemeColorType,
} from '@/lib/theme-colors'

type Theme = 'dark' | 'light' | 'system'
type ResolvedTheme = Exclude<Theme, 'system'>

const DEFAULT_THEME = 'system'
const THEME_COOKIE_NAME = 'vite-ui-theme'
const THEME_COOKIE_MAX_AGE = 60 * 60 * 24 * 365 // 1 year

const PRIMARY_COLOR_COOKIE_NAME = 'vite-ui-primary'
const CUSTOM_PRIMARY_COLOR_COOKIE_NAME = 'vite-ui-primary-custom'
const RADIUS_COOKIE_NAME = 'vite-ui-radius'
const FONT_SIZE_COOKIE_NAME = 'vite-ui-font-size'
const GRAY_MODE_COOKIE_NAME = 'vite-ui-gray-mode'
const WEAK_MODE_COOKIE_NAME = 'vite-ui-weak-mode'

const PRIMARY_COLOR_VARIABLES = PRIMARY_PALETTE_VARIABLES

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
}

type ThemeProviderState = {
  defaultTheme: Theme
  resolvedTheme: ResolvedTheme
  theme: Theme
  setTheme: (theme: Theme) => void
  resetTheme: () => void

  primaryColor: PrimaryColor
  customPrimaryColor: string
  setPrimaryColor: (color: ThemeColorType, customColor?: string) => void
  resetPrimaryColor: () => void

  radius: RadiusOption | null
  setRadius: (radius: RadiusOption) => void
  resetRadius: () => void

  fontSize: number
  setFontSize: (fontSize: number) => void
  resetFontSize: () => void

  grayMode: boolean
  setGrayMode: (grayMode: boolean) => void
  resetGrayMode: () => void

  weakMode: boolean
  setWeakMode: (weakMode: boolean) => void
  resetWeakMode: () => void
}

const initialState: ThemeProviderState = {
  defaultTheme: DEFAULT_THEME,
  resolvedTheme: 'light',
  theme: DEFAULT_THEME,
  setTheme: () => null,
  resetTheme: () => null,
  primaryColor: 'none',
  customPrimaryColor: DEFAULT_CUSTOM_COLOR,
  setPrimaryColor: () => null,
  resetPrimaryColor: () => null,
  radius: null,
  setRadius: () => null,
  resetRadius: () => null,
  fontSize: DEFAULT_FONT_SIZE,
  setFontSize: () => null,
  resetFontSize: () => null,
  grayMode: false,
  setGrayMode: () => null,
  resetGrayMode: () => null,
  weakMode: false,
  setWeakMode: () => null,
  resetWeakMode: () => null,
}

const ThemeContext = createContext<ThemeProviderState>(initialState)

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

export function ThemeProvider({
  children,
  defaultTheme = DEFAULT_THEME,
  storageKey = THEME_COOKIE_NAME,
  ...props
}: ThemeProviderProps) {
  const [theme, _setTheme] = useState<Theme>(
    () => (getCookie(storageKey) as Theme) || defaultTheme
  )

  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(getSystemTheme)

  const [primaryColor, _setPrimaryColor] = useState<PrimaryColor>(() => {
    const saved = getCookie(PRIMARY_COLOR_COOKIE_NAME)
    return isThemeColorType(saved) ? saved : 'none'
  })

  const [customPrimaryColor, _setCustomPrimaryColor] = useState<string>(
    () => getCookie(CUSTOM_PRIMARY_COLOR_COOKIE_NAME) || DEFAULT_CUSTOM_COLOR
  )

  const [radius, _setRadius] = useState<RadiusOption | null>(() => {
    const saved = getCookie(RADIUS_COOKIE_NAME)
    return isRadiusOption(saved) ? saved : null
  })

  const [fontSize, _setFontSize] = useState<number>(() => {
    const saved = Number.parseInt(getCookie(FONT_SIZE_COOKIE_NAME) ?? '', 10)
    return isFontSize(saved) ? saved : DEFAULT_FONT_SIZE
  })

  const [grayMode, _setGrayMode] = useState<boolean>(
    () => getCookie(GRAY_MODE_COOKIE_NAME) === 'true'
  )

  const [weakMode, _setWeakMode] = useState<boolean>(
    () => getCookie(WEAK_MODE_COOKIE_NAME) === 'true'
  )

  const resolvedTheme: ResolvedTheme = theme === 'system' ? systemTheme : theme

  // Track the system preference so `system` themes stay in sync.
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = () => setSystemTheme(getSystemTheme())

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  useEffect(() => {
    const root = window.document.documentElement
    root.classList.remove('light', 'dark') // Remove existing theme classes
    root.classList.add(resolvedTheme) // Add the new theme class
  }, [resolvedTheme])

  // Apply the selected primary color as CSS variables.
  useEffect(() => {
    const root = window.document.documentElement
    const preset = THEME_COLOR_PRESETS.find(
      (item) => item.type === primaryColor
    )

    const clear = () => {
      PRIMARY_COLOR_VARIABLES.forEach((name) => root.style.removeProperty(name))
    }

    if (!preset) {
      clear()
      return
    }

    let color: string | null
    let foreground: string

    if (preset.type === 'custom') {
      color = customPrimaryColor
      foreground = getContrastForeground(customPrimaryColor)
    } else {
      const dark = resolvedTheme === 'dark'
      // Presets are stored as `hsl()` values; expand them through the same
      // palette generator as a custom colour.
      color = hslToHex(dark ? preset.dark : preset.light)
      foreground = dark ? preset.darkForeground : preset.lightForeground
    }

    if (!color) {
      clear()
      return
    }

    // vben's `generatorColorVariables`: one 50–950 scale per primary colour,
    // with `--primary-500` aliased to the base token.
    const variables = buildPrimaryColorVariables(color, { foreground })
    if (Object.keys(variables).length === 0) {
      clear()
      return
    }
    for (const [name, value] of Object.entries(variables)) {
      root.style.setProperty(name, value)
    }
  }, [primaryColor, customPrimaryColor, resolvedTheme])

  // Apply the selected corner radius.
  useEffect(() => {
    const root = window.document.documentElement
    if (radius) {
      root.style.setProperty('--radius', `${radius}rem`)
    } else {
      root.style.removeProperty('--radius')
    }
  }, [radius])

  // Apply the base font size, mirroring vben's `--font-size-base`.
  useEffect(() => {
    window.document.documentElement.style.setProperty(
      '--font-size-base',
      `${fontSize}px`
    )
  }, [fontSize])

  // Toggle the gray / weak color filters, mirroring vben's `colorGrayMode` and
  // `colorWeakMode` application classes.
  useEffect(() => {
    const root = window.document.documentElement
    root.classList.toggle('grayscale-mode', grayMode)
    root.classList.toggle('invert-mode', weakMode)
  }, [grayMode, weakMode])

  const setTheme = (theme: Theme) => {
    setCookie(storageKey, theme, THEME_COOKIE_MAX_AGE)
    _setTheme(theme)
  }

  const resetTheme = () => {
    removeCookie(storageKey)
    _setTheme(defaultTheme)
  }

  const setPrimaryColor = (color: ThemeColorType, customColor?: string) => {
    if (customColor) {
      _setCustomPrimaryColor(customColor)
      setCookie(
        CUSTOM_PRIMARY_COLOR_COOKIE_NAME,
        customColor,
        THEME_COOKIE_MAX_AGE
      )
    }
    _setPrimaryColor(color)
    setCookie(PRIMARY_COLOR_COOKIE_NAME, color, THEME_COOKIE_MAX_AGE)
  }

  const resetPrimaryColor = () => {
    removeCookie(PRIMARY_COLOR_COOKIE_NAME)
    removeCookie(CUSTOM_PRIMARY_COLOR_COOKIE_NAME)
    _setPrimaryColor('none')
    _setCustomPrimaryColor(DEFAULT_CUSTOM_COLOR)
  }

  const setRadius = (radius: RadiusOption) => {
    setCookie(RADIUS_COOKIE_NAME, radius, THEME_COOKIE_MAX_AGE)
    _setRadius(radius)
  }

  const resetRadius = () => {
    removeCookie(RADIUS_COOKIE_NAME)
    _setRadius(null)
  }

  const setFontSize = (value: number) => {
    const next = Math.min(
      FONT_SIZE_MAX,
      Math.max(FONT_SIZE_MIN, Math.round(value))
    )
    setCookie(FONT_SIZE_COOKIE_NAME, String(next), THEME_COOKIE_MAX_AGE)
    _setFontSize(next)
  }

  const resetFontSize = () => {
    removeCookie(FONT_SIZE_COOKIE_NAME)
    _setFontSize(DEFAULT_FONT_SIZE)
  }

  const setGrayMode = (value: boolean) => {
    setCookie(GRAY_MODE_COOKIE_NAME, String(value), THEME_COOKIE_MAX_AGE)
    _setGrayMode(value)
  }

  const resetGrayMode = () => {
    removeCookie(GRAY_MODE_COOKIE_NAME)
    _setGrayMode(false)
  }

  const setWeakMode = (value: boolean) => {
    setCookie(WEAK_MODE_COOKIE_NAME, String(value), THEME_COOKIE_MAX_AGE)
    _setWeakMode(value)
  }

  const resetWeakMode = () => {
    removeCookie(WEAK_MODE_COOKIE_NAME)
    _setWeakMode(false)
  }

  const contextValue = {
    defaultTheme,
    resolvedTheme,
    resetTheme,
    theme,
    setTheme,
    primaryColor,
    customPrimaryColor,
    setPrimaryColor,
    resetPrimaryColor,
    radius,
    setRadius,
    resetRadius,
    fontSize,
    setFontSize,
    resetFontSize,
    grayMode,
    setGrayMode,
    resetGrayMode,
    weakMode,
    setWeakMode,
    resetWeakMode,
  }

  return (
    <ThemeContext value={contextValue} {...props}>
      {children}
    </ThemeContext>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => {
  const context = useContext(ThemeContext)

  if (!context) throw new Error('useTheme must be used within a ThemeProvider')

  return context
}
