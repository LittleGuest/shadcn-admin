import { describe, expect, it } from 'vitest'
import {
  hasAutoActivateChildLayout,
  hasBreadcrumbLayout,
  hasSidebarLayout,
  hasSplitNavLayout,
  hasTwoColumnLayout,
  isFullContentLayout,
  isHeaderNavLayout,
  isMixedNavLayout,
  isSideNavLayout,
} from './layout-presets'

// The predicates must stay in sync with vue-vben-admin's `usePreferences`
// (`packages/@core/preferences/src/use-preferences.ts`), which the preference
// blocks use to grey out the sections a preset ignores.
describe('layout-presets', () => {
  it('flags full content on its own', () => {
    expect(isFullContentLayout('full-content')).toBe(true)
    expect(isFullContentLayout('sidebar-nav')).toBe(false)
  })

  it('detects every preset that renders a sidebar', () => {
    expect(hasSidebarLayout('sidebar-nav')).toBe(true)
    expect(hasSidebarLayout('sidebar-mixed-nav')).toBe(true)
    expect(hasSidebarLayout('mixed-nav')).toBe(true)
    expect(hasSidebarLayout('header-mixed-nav')).toBe(true)
    expect(hasSidebarLayout('header-sidebar-nav')).toBe(true)
    // vben's `isSideMode` excludes the horizontal and full content presets.
    expect(hasSidebarLayout('header-nav')).toBe(false)
    expect(hasSidebarLayout('full-content')).toBe(false)
  })

  it('limits the breadcrumb to the vertical presets', () => {
    expect(hasBreadcrumbLayout('sidebar-nav')).toBe(true)
    expect(hasBreadcrumbLayout('sidebar-mixed-nav')).toBe(true)
    expect(hasBreadcrumbLayout('header-sidebar-nav')).toBe(true)
    expect(hasBreadcrumbLayout('header-nav')).toBe(false)
    expect(hasBreadcrumbLayout('mixed-nav')).toBe(false)
    expect(hasBreadcrumbLayout('header-mixed-nav')).toBe(false)
    expect(hasBreadcrumbLayout('full-content')).toBe(false)
  })

  it('only splits the menu in the mixed navigation preset', () => {
    expect(hasSplitNavLayout('mixed-nav')).toBe(true)
    expect(hasSplitNavLayout('sidebar-mixed-nav')).toBe(false)
  })

  it('enables auto activate child for the mixed presets', () => {
    expect(hasAutoActivateChildLayout('sidebar-mixed-nav')).toBe(true)
    expect(hasAutoActivateChildLayout('mixed-nav')).toBe(true)
    expect(hasAutoActivateChildLayout('header-mixed-nav')).toBe(true)
    expect(hasAutoActivateChildLayout('sidebar-nav')).toBe(false)
    expect(hasAutoActivateChildLayout('header-sidebar-nav')).toBe(false)
  })

  it('detects the two column presets', () => {
    expect(hasTwoColumnLayout('sidebar-mixed-nav')).toBe(true)
    expect(hasTwoColumnLayout('header-mixed-nav')).toBe(true)
    expect(hasTwoColumnLayout('sidebar-nav')).toBe(false)
  })

  it('exposes the single preset matchers', () => {
    expect(isSideNavLayout('sidebar-nav')).toBe(true)
    expect(isHeaderNavLayout('header-nav')).toBe(true)
    expect(isMixedNavLayout('mixed-nav')).toBe(true)
    expect(isMixedNavLayout('header-mixed-nav')).toBe(false)
  })
})
