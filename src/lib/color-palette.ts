/**
 * Colour-scale generation, mirroring vben's `generatorColorVariables`
 * (`@vben-core/shared/color`): the primary colour is expanded into the
 * 50–950 scale used by the design tokens, then exposed as CSS variables.
 *
 * vben delegates the mixing to the `theme-colors` package; the same tint /
 * shade ladder is implemented here so no new dependency is needed.
 */

const PALETTE_LEVELS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]

/** How much white is mixed into the base colour for the light steps. */
const TINT_WEIGHTS: Record<number, number> = {
  50: 0.95,
  100: 0.9,
  200: 0.75,
  300: 0.6,
  400: 0.3,
}

/** How much black is mixed into the base colour for the dark steps. */
const SHADE_WEIGHTS: Record<number, number> = {
  600: 0.12,
  700: 0.24,
  800: 0.38,
  900: 0.5,
  950: 0.68,
}

export type Rgb = { r: number; g: number; b: number }

function clampChannel(value: number) {
  return Math.min(255, Math.max(0, Math.round(value)))
}

function normalizeHex(hex: string): string | null {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  return match ? `#${match[1].toLowerCase()}` : null
}

export function hexToRgb(hex: string): Rgb | null {
  const normalized = normalizeHex(hex)
  if (!normalized) return null
  return {
    r: parseInt(normalized.slice(1, 3), 16),
    g: parseInt(normalized.slice(3, 5), 16),
    b: parseInt(normalized.slice(5, 7), 16),
  }
}

function rgbToHex({ r, g, b }: Rgb): string {
  return `#${[r, g, b]
    .map((channel) => clampChannel(channel).toString(16).padStart(2, '0'))
    .join('')}`
}

/** Parse an `hsl(212 100% 45%)` CSS value into a hex colour. */
export function hslToHex(value: string): string | null {
  const match =
    /^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/i.exec(
      value.trim()
    )
  if (!match) return null

  const hue = Number.parseFloat(match[1])
  const saturation = Number.parseFloat(match[2]) / 100
  const lightness = Number.parseFloat(match[3]) / 100

  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation
  const sector = (((hue % 360) + 360) % 360) / 60
  const secondary = chroma * (1 - Math.abs((sector % 2) - 1))
  const offset = lightness - chroma / 2

  const [r, g, b] =
    sector < 1
      ? [chroma, secondary, 0]
      : sector < 2
        ? [secondary, chroma, 0]
        : sector < 3
          ? [0, chroma, secondary]
          : sector < 4
            ? [0, secondary, chroma]
            : sector < 5
              ? [secondary, 0, chroma]
              : [chroma, 0, secondary]

  return rgbToHex({
    r: (r + offset) * 255,
    g: (g + offset) * 255,
    b: (b + offset) * 255,
  })
}

export function rgbToHsl({ r, g, b }: Rgb) {
  const red = r / 255
  const green = g / 255
  const blue = b / 255

  const max = Math.max(red, green, blue)
  const min = Math.min(red, green, blue)
  const lightness = (max + min) / 2
  const delta = max - min

  let hue = 0
  let saturation = 0

  if (delta !== 0) {
    saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min)

    if (max === red) hue = (green - blue) / delta + (green < blue ? 6 : 0)
    else if (max === green) hue = (blue - red) / delta + 2
    else hue = (red - green) / delta + 4

    hue *= 60
  }

  return {
    h: Math.round(hue),
    s: Math.round(saturation * 100),
    l: Math.round(lightness * 100),
  }
}

/** `hsl()` value in the space-separated form the design tokens use. */
function rgbToHslCss(rgb: Rgb): string {
  const { h, s, l } = rgbToHsl(rgb)
  return `hsl(${h} ${s}% ${l}%)`
}

/** Mix `amount` of white (positive) or black (negative) into a colour. */
function mixChannel(channel: number, target: number, amount: number) {
  return clampChannel(channel + (target - channel) * amount)
}

function mixColors(color: Rgb, target: Rgb, amount: number): Rgb {
  return {
    r: mixChannel(color.r, target.r, amount),
    g: mixChannel(color.g, target.g, amount),
    b: mixChannel(color.b, target.b, amount),
  }
}

const WHITE: Rgb = { r: 255, g: 255, b: 255 }
const BLACK: Rgb = { r: 0, g: 0, b: 0 }

/**
 * Expand a `#rrggbb` colour into the 50–950 scale, returning CSS-ready `hsl()`
 * values keyed by level. `500` is the base colour itself.
 */
export function generateColorPalette(hex: string): Record<number, string> {
  const base = hexToRgb(hex)
  if (!base) return {}

  const palette: Record<number, string> = {}

  for (const level of PALETTE_LEVELS) {
    if (level === 500) {
      palette[level] = rgbToHslCss(base)
      continue
    }

    const tint = TINT_WEIGHTS[level]
    const shade = SHADE_WEIGHTS[level]
    const mixed =
      tint !== undefined
        ? mixColors(base, WHITE, tint)
        : mixColors(base, BLACK, shade ?? 0)

    palette[level] = rgbToHslCss(mixed)
  }

  return palette
}

/** WCAG relative luminance, used to pick a readable foreground. */
export function relativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex)
  if (!rgb) return 1

  const channels = [rgb.r, rgb.g, rgb.b].map((channel) => {
    const value = channel / 255
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })

  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
}

/**
 * The full `--primary-50 … --primary-950` variable set plus the shadcn
 * aliases (`--primary`, `--ring`, `--sidebar-primary`).
 */
export function buildPrimaryColorVariables(
  hex: string,
  options: { foreground: string }
): Record<string, string> {
  const palette = generateColorPalette(hex)
  const variables: Record<string, string> = {}

  for (const level of PALETTE_LEVELS) {
    const value = palette[level]
    if (value) variables[`--primary-${level}`] = value
  }

  const base = palette[500]
  if (!base) return variables

  variables['--primary'] = base
  variables['--primary-foreground'] = options.foreground
  variables['--ring'] = base
  variables['--sidebar-primary'] = base
  variables['--sidebar-primary-foreground'] = options.foreground

  return variables
}

/** Variable names touched by the palette, used when clearing them. */
export const PRIMARY_PALETTE_VARIABLES = [
  ...PALETTE_LEVELS.map((level) => `--primary-${level}`),
  '--primary',
  '--primary-foreground',
  '--ring',
  '--sidebar-primary',
  '--sidebar-primary-foreground',
]
