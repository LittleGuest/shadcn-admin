/**
 * vben 的 `app.zIndex`（默认 200）是布局骨架的基准层级：
 * - header: zIndex + (mixed-nav ? 1 : 0)
 * - sidebar: zIndex + ((isMobile || isSideMode) ? 1 : -1) + (mixed-nav ? 1 : 0)
 * - footer / mask: zIndex
 *
 * 弹层（弹窗、抽屉、下拉、气泡）在 vben 中由 UI 库自己管理（Ant Design 默认 1000），
 * 这里用「基准层级 + 800」表达同样的默认值：200 + 800 = 1000。
 */
export const POPUP_Z_INDEX_OFFSET = 800

type LayoutLayerContext = {
  zIndex: number
  isMobile: boolean
  isSideMode: boolean
  isMixedNav: boolean
}

type LayoutLayers = {
  base: number
  header: number
  sidebar: number
  footer: number
  mask: number
  popup: number
}

export function resolveLayoutLayers({
  zIndex,
  isMobile,
  isSideMode,
  isMixedNav,
}: LayoutLayerContext): LayoutLayers {
  const mixedOffset = isMixedNav ? 1 : 0
  return {
    base: zIndex,
    header: zIndex + mixedOffset,
    sidebar: zIndex + (isMobile || isSideMode ? 1 : -1) + mixedOffset,
    footer: zIndex,
    mask: zIndex,
    popup: zIndex + POPUP_Z_INDEX_OFFSET,
  }
}
