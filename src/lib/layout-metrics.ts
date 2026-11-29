/**
 * Layout metrics shared with CSS.
 *
 * `--layout-header-height` / `--layout-tabbar-height` are declared in
 * `src/styles/index.css`; keep both in sync. They exist as CSS variables so
 * Tailwind classes (`h-(--layout-header-height)`) and inline offsets stay
 * consistent across the header, tabbar and sidebar brand row.
 */

/** vben's default `header.height`. */
export const LAYOUT_HEADER_HEIGHT = 50

/** vben's default `tabbar.height`. */
export const LAYOUT_TABBAR_HEIGHT = 38

/** vben's sidebar logo slot is one pixel shorter than the header. */
export const SIDEBAR_BRAND_HEIGHT = LAYOUT_HEADER_HEIGHT - 1
