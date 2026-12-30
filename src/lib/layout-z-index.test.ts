import { describe, expect, it } from 'vitest'
import { POPUP_Z_INDEX_OFFSET, resolveLayoutLayers } from './layout-z-index'

describe('resolveLayoutLayers', () => {
  it('matches vben defaults for the sidebar-nav layout', () => {
    const layers = resolveLayoutLayers({
      zIndex: 200,
      isMobile: false,
      isSideMode: true,
      isMixedNav: false,
    })

    expect(layers).toEqual({
      base: 200,
      header: 200,
      sidebar: 201,
      footer: 200,
      mask: 200,
      popup: 200 + POPUP_Z_INDEX_OFFSET,
    })
    // vben 默认弹层层级来自 UI 库（Ant Design 为 1000）
    expect(layers.popup).toBe(1000)
  })

  it('lifts header and sidebar by one in mixed-nav', () => {
    const layers = resolveLayoutLayers({
      zIndex: 200,
      isMobile: false,
      isSideMode: true,
      isMixedNav: true,
    })

    expect(layers.header).toBe(201)
    expect(layers.sidebar).toBe(202)
  })

  it('keeps header on the base level for header-mixed-nav', () => {
    const layers = resolveLayoutLayers({
      zIndex: 200,
      isMobile: false,
      isSideMode: true,
      isMixedNav: false,
    })

    expect(layers.header).toBe(200)
    expect(layers.sidebar).toBe(201)
  })

  it('puts the sidebar below the base level outside side layouts', () => {
    const headerNav = resolveLayoutLayers({
      zIndex: 200,
      isMobile: false,
      isSideMode: false,
      isMixedNav: false,
    })
    expect(headerNav.header).toBe(200)
    expect(headerNav.sidebar).toBe(199)

    const fullContent = resolveLayoutLayers({
      zIndex: 200,
      isMobile: false,
      isSideMode: false,
      isMixedNav: false,
    })
    expect(fullContent.header).toBe(200)
    expect(fullContent.sidebar).toBe(199)
  })

  it('puts the mobile sidebar above its mask', () => {
    const layers = resolveLayoutLayers({
      zIndex: 200,
      isMobile: true,
      isSideMode: false,
      isMixedNav: false,
    })

    expect(layers.mask).toBe(200)
    expect(layers.sidebar).toBe(201)
  })

  it('keeps popups above the layout chrome for any base value', () => {
    const layers = resolveLayoutLayers({
      zIndex: 3000,
      isMobile: false,
      isSideMode: true,
      isMixedNav: true,
    })

    expect(layers.base).toBe(3000)
    expect(layers.header).toBe(3001)
    expect(layers.sidebar).toBe(3002)
    expect(layers.popup).toBe(3800)
    expect(layers.popup).toBeGreaterThan(layers.sidebar)
  })
})
