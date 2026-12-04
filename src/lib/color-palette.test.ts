import { describe, expect, it } from 'vitest'
import {
  buildPrimaryColorVariables,
  generateColorPalette,
  hexToRgb,
  hslToHex,
  relativeLuminance,
  rgbToHsl,
} from './color-palette'

const LEVELS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]

function lightnessOf(value: string) {
  const match = /hsl\(\d+ \d+% (\d+)%\)/.exec(value)
  return match ? Number(match[1]) : Number.NaN
}

describe('generateColorPalette', () => {
  it('returns every level from 50 to 950', () => {
    const palette = generateColorPalette('#2563eb')
    expect(
      Object.keys(palette)
        .map(Number)
        .sort((a, b) => a - b)
    ).toEqual(LEVELS)
  })

  it('keeps the base colour on 500', () => {
    const palette = generateColorPalette('#2563eb')
    const base = hexToRgb('#2563eb')!
    const { h, s } = rgbToHsl(base)
    expect(palette[500]).toBe(`hsl(${h} ${s}% ${rgbToHsl(base).l}%)`)
  })

  it('gets lighter towards 50 and darker towards 950', () => {
    const palette = generateColorPalette('#2563eb')
    const lightness = LEVELS.map((level) => lightnessOf(palette[level]))

    for (let index = 1; index < lightness.length; index += 1) {
      expect(lightness[index]).toBeLessThan(lightness[index - 1])
    }
  })

  it('ignores invalid colours', () => {
    expect(generateColorPalette('not-a-color')).toEqual({})
    expect(generateColorPalette('#12')).toEqual({})
  })
})

describe('hslToHex', () => {
  it('converts the preset hsl values back to hex', () => {
    expect(hslToHex('hsl(212 100% 45%)')).toBe('#006be6')
    expect(hslToHex('hsl(161 90% 43%)')).toMatch(/^#[0-9a-f]{6}$/)
  })

  it('rejects other formats', () => {
    expect(hslToHex('#2563eb')).toBeNull()
  })
})

describe('buildPrimaryColorVariables', () => {
  it('exposes the palette plus the shadcn aliases', () => {
    const variables = buildPrimaryColorVariables('#2563eb', {
      foreground: 'hsl(0 0% 100%)',
    })

    for (const level of LEVELS) {
      expect(variables[`--primary-${level}`]).toMatch(/^hsl\(/)
    }
    expect(variables['--primary']).toBe(variables['--primary-500'])
    expect(variables['--ring']).toBe(variables['--primary-500'])
    expect(variables['--sidebar-primary']).toBe(variables['--primary-500'])
    expect(variables['--primary-foreground']).toBe('hsl(0 0% 100%)')
  })

  it('prefers a light foreground for dark brand colours', () => {
    // relativeLuminance is what getContrastForeground uses internally.
    expect(relativeLuminance('#0b1f3a')).toBeLessThan(0.4)
    expect(relativeLuminance('#fde047')).toBeGreaterThan(0.4)
  })
})
