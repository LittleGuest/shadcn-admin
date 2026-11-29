import { describe, expect, it } from 'vitest'
import {
  getContrastForeground,
  hexToHsl,
  isRadiusOption,
  isThemeColorType,
} from './theme-colors'

describe('theme-colors', () => {
  it('converts hex colors to hsl', () => {
    expect(hexToHsl('#2563eb')).toBe('hsl(221 83% 53%)')
    expect(hexToHsl('ffffff')).toBe('hsl(0 0% 100%)')
  })

  it('returns null for invalid hex colors', () => {
    expect(hexToHsl('not-a-color')).toBeNull()
    expect(hexToHsl('#fff')).toBeNull()
  })

  it('picks a readable foreground color', () => {
    expect(getContrastForeground('#ffffff')).toBe('hsl(240 6% 10%)')
    expect(getContrastForeground('#000000')).toBe('hsl(0 0% 100%)')
  })

  it('validates preset and radius values', () => {
    expect(isThemeColorType('violet')).toBe(true)
    expect(isThemeColorType('custom')).toBe(true)
    expect(isThemeColorType('unknown')).toBe(false)
    expect(isRadiusOption('0.5')).toBe(true)
    expect(isRadiusOption('2')).toBe(false)
  })
})
