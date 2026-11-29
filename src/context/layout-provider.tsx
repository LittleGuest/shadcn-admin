import { createContext, useContext, useState } from 'react'
import { getCookie, setCookie } from '@/lib/cookies'
import { useIsMobile } from '@/hooks/use-mobile'

export type Collapsible = 'offcanvas' | 'icon' | 'none'
export type ContentCompact = 'wide' | 'compact'
export type NavigationStyle = 'rounded' | 'plain'
/** Root layout preset. Mirrors the vben `app.layout` values in use here. */
export type LayoutType =
  | 'sidebar-nav'
  | 'sidebar-mixed-nav'
  | 'header-nav'
  | 'header-sidebar-nav'
  | 'mixed-nav'
  | 'header-mixed-nav'
  | 'full-content'

const LAYOUT_TYPES: LayoutType[] = [
  'sidebar-nav',
  'sidebar-mixed-nav',
  'header-nav',
  'header-sidebar-nav',
  'mixed-nav',
  'header-mixed-nav',
  'full-content',
]
type Variant = 'inset' | 'sidebar' | 'floating'

// Cookie constants following the pattern from sidebar.tsx
const LAYOUT_TYPE_COOKIE_NAME = 'layout_type'
const LAYOUT_COLLAPSIBLE_COOKIE_NAME = 'layout_collapsible'
const LAYOUT_VARIANT_COOKIE_NAME = 'layout_variant'
const LAYOUT_CONTENT_COMPACT_COOKIE_NAME = 'layout_content_compact'
const LAYOUT_ACCORDION_COOKIE_NAME = 'layout_accordion'
const LAYOUT_NAVIGATION_STYLE_COOKIE_NAME = 'layout_navigation_style'
const LAYOUT_NAVIGATION_SPLIT_COOKIE_NAME = 'layout_navigation_split'
const LAYOUT_FOOTER_ENABLED_COOKIE_NAME = 'layout_footer_enabled'
const LAYOUT_FOOTER_FIXED_COOKIE_NAME = 'layout_footer_fixed'
const LAYOUT_SIDEBAR_ENABLED_COOKIE_NAME = 'layout_sidebar_enabled'
const LAYOUT_SIDEBAR_WIDTH_COOKIE_NAME = 'layout_sidebar_width'
const LAYOUT_SIDEBAR_DRAGGABLE_COOKIE_NAME = 'layout_sidebar_draggable'
const LAYOUT_SIDEBAR_COLLAPSED_COOKIE_NAME = 'layout_sidebar_collapsed'
const LAYOUT_SIDEBAR_EXPAND_ON_HOVER_COOKIE_NAME =
  'layout_sidebar_expand_on_hover'
const LAYOUT_SIDEBAR_COLLAPSED_SHOW_TITLE_COOKIE_NAME =
  'layout_sidebar_collapsed_show_title'
const LAYOUT_SIDEBAR_COLLAPSED_BUTTON_COOKIE_NAME =
  'layout_sidebar_collapsed_button'
const LAYOUT_SIDEBAR_FIXED_BUTTON_COOKIE_NAME = 'layout_sidebar_fixed_button'
const LAYOUT_SIDEBAR_AUTO_ACTIVATE_CHILD_COOKIE_NAME =
  'layout_sidebar_auto_activate_child'
// Cookie written by the shadcn sidebar provider; used as the initial fallback.
const SIDEBAR_STATE_COOKIE_NAME = 'sidebar_state'
const LAYOUT_COOKIE_MAX_AGE = 60 * 60 * 24 * 7 // 7 days

// Default values
// Matches vben's default `app.layout` preference.
export const DEFAULT_LAYOUT_TYPE: LayoutType = 'sidebar-nav'
// vben has no inset/floating sidebar variant: the content region is flush with
// the sidebar, the header and the tabbar, so `sidebar` is the default look.
const DEFAULT_VARIANT: Variant = 'sidebar'
const DEFAULT_COLLAPSIBLE = 'icon'
const DEFAULT_CONTENT_COMPACT: ContentCompact = 'wide'
// Matches vben's default `navigation.accordion` preference.
const DEFAULT_ACCORDION = true
// Matches vben's default `navigation.styleType` preference.
const DEFAULT_NAVIGATION_STYLE: NavigationStyle = 'rounded'
// Matches vben's default `navigation.split` preference.
const DEFAULT_NAVIGATION_SPLIT = true
// Matches vben's default `footer.enable` / `footer.fixed` preferences.
const DEFAULT_FOOTER_ENABLED = false
const DEFAULT_FOOTER_FIXED = false
// Matches vben's `sidebar.enable` / `sidebar.width` preferences.
export const DEFAULT_SIDEBAR_ENABLED = true
export const DEFAULT_SIDEBAR_WIDTH = 224
// Matches vben's default `sidebar.draggable` preference.
export const DEFAULT_SIDEBAR_DRAGGABLE = true
// Matches vben's `sidebar.collapsed` / `sidebar.expandOnHover` defaults.
export const DEFAULT_SIDEBAR_COLLAPSED = false
export const DEFAULT_SIDEBAR_EXPAND_ON_HOVER = true
// Matches vben's `sidebar.collapsedShowTitle` default.
export const DEFAULT_SIDEBAR_COLLAPSED_SHOW_TITLE = false
// Matches vben's `sidebar.collapsedButton` / `sidebar.fixedButton` defaults.
export const DEFAULT_SIDEBAR_COLLAPSED_BUTTON = true
export const DEFAULT_SIDEBAR_FIXED_BUTTON = true
// Matches vben's default `sidebar.autoActivateChild` preference.
export const DEFAULT_SIDEBAR_AUTO_ACTIVATE_CHILD = false
export const SIDEBAR_WIDTH_MIN = 160
export const SIDEBAR_WIDTH_MAX = 320
export const SIDEBAR_WIDTH_STEP = 10

// Fixed width used by the compact content layout, matching vben's default.
export const CONTENT_COMPACT_WIDTH = 1200

// Root-menu rail width of the two-column layout, matching vben's
// `sidebar.mixedWidth` default.
export const MIXED_NAV_WIDTH = 80

function clampSidebarWidth(width: number) {
  return Math.min(SIDEBAR_WIDTH_MAX, Math.max(SIDEBAR_WIDTH_MIN, width))
}

function parseSidebarWidth(value: string | undefined) {
  const width = Number(value)
  return value && Number.isFinite(width)
    ? clampSidebarWidth(width)
    : DEFAULT_SIDEBAR_WIDTH
}

function parseSidebarCollapsed() {
  const saved = getCookie(LAYOUT_SIDEBAR_COLLAPSED_COOKIE_NAME)
  if (saved !== undefined) return saved !== 'false'

  // Migrate the collapse state kept by the shadcn sidebar provider.
  const sidebarState = getCookie(SIDEBAR_STATE_COOKIE_NAME)
  return sidebarState === undefined
    ? DEFAULT_SIDEBAR_COLLAPSED
    : sidebarState === 'false'
}

type LayoutContextType = {
  resetLayout: () => void

  defaultLayoutType: LayoutType
  layoutType: LayoutType
  setLayoutType: (layoutType: LayoutType) => void

  defaultCollapsible: Collapsible
  collapsible: Collapsible
  setCollapsible: (collapsible: Collapsible) => void

  defaultVariant: Variant
  variant: Variant
  setVariant: (variant: Variant) => void

  defaultContentCompact: ContentCompact
  contentCompact: ContentCompact
  setContentCompact: (contentCompact: ContentCompact) => void
  contentCompactWidth: number

  defaultAccordion: boolean
  accordion: boolean
  setAccordion: (accordion: boolean) => void

  defaultNavigationStyle: NavigationStyle
  navigationStyle: NavigationStyle
  setNavigationStyle: (navigationStyle: NavigationStyle) => void

  defaultNavigationSplit: boolean
  navigationSplit: boolean
  setNavigationSplit: (navigationSplit: boolean) => void

  defaultFooterEnabled: boolean
  footerEnabled: boolean
  setFooterEnabled: (footerEnabled: boolean) => void

  defaultFooterFixed: boolean
  footerFixed: boolean
  setFooterFixed: (footerFixed: boolean) => void

  defaultSidebarEnabled: boolean
  sidebarEnabled: boolean
  setSidebarEnabled: (sidebarEnabled: boolean) => void

  defaultSidebarWidth: number
  sidebarWidth: number
  setSidebarWidth: (sidebarWidth: number) => void

  defaultSidebarDraggable: boolean
  sidebarDraggable: boolean
  setSidebarDraggable: (sidebarDraggable: boolean) => void

  defaultSidebarCollapsed: boolean
  sidebarCollapsed: boolean
  setSidebarCollapsed: (sidebarCollapsed: boolean) => void

  defaultSidebarExpandOnHover: boolean
  sidebarExpandOnHover: boolean
  setSidebarExpandOnHover: (sidebarExpandOnHover: boolean) => void

  defaultSidebarCollapsedShowTitle: boolean
  sidebarCollapsedShowTitle: boolean
  setSidebarCollapsedShowTitle: (sidebarCollapsedShowTitle: boolean) => void

  defaultSidebarCollapsedButton: boolean
  sidebarCollapsedButton: boolean
  setSidebarCollapsedButton: (sidebarCollapsedButton: boolean) => void

  defaultSidebarFixedButton: boolean
  sidebarFixedButton: boolean
  setSidebarFixedButton: (sidebarFixedButton: boolean) => void

  defaultAutoActivateChild: boolean
  autoActivateChild: boolean
  setAutoActivateChild: (autoActivateChild: boolean) => void
}

const LayoutContext = createContext<LayoutContextType | null>(null)

type LayoutProviderProps = {
  children: React.ReactNode
}

export function LayoutProvider({ children }: LayoutProviderProps) {
  const [layoutType, _setLayoutType] = useState<LayoutType>(() => {
    const saved = getCookie(LAYOUT_TYPE_COOKIE_NAME) as LayoutType | undefined
    return saved && LAYOUT_TYPES.includes(saved) ? saved : DEFAULT_LAYOUT_TYPE
  })

  const [collapsible, _setCollapsible] = useState<Collapsible>(() => {
    const saved = getCookie(LAYOUT_COLLAPSIBLE_COOKIE_NAME)
    return (saved as Collapsible) || DEFAULT_COLLAPSIBLE
  })

  const [variant, _setVariant] = useState<Variant>(() => {
    const saved = getCookie(LAYOUT_VARIANT_COOKIE_NAME)
    return (saved as Variant) || DEFAULT_VARIANT
  })

  const [contentCompact, _setContentCompact] = useState<ContentCompact>(() => {
    const saved = getCookie(LAYOUT_CONTENT_COMPACT_COOKIE_NAME)
    return saved === 'compact' || saved === 'wide'
      ? saved
      : DEFAULT_CONTENT_COMPACT
  })

  const [accordion, _setAccordion] = useState<boolean>(() => {
    const saved = getCookie(LAYOUT_ACCORDION_COOKIE_NAME)
    return saved === undefined ? DEFAULT_ACCORDION : saved !== 'false'
  })

  const [navigationStyle, _setNavigationStyle] = useState<NavigationStyle>(
    () => {
      const saved = getCookie(LAYOUT_NAVIGATION_STYLE_COOKIE_NAME)
      return saved === 'plain' || saved === 'rounded'
        ? saved
        : DEFAULT_NAVIGATION_STYLE
    }
  )

  const [navigationSplit, _setNavigationSplit] = useState<boolean>(() => {
    const saved = getCookie(LAYOUT_NAVIGATION_SPLIT_COOKIE_NAME)
    return saved === undefined ? DEFAULT_NAVIGATION_SPLIT : saved !== 'false'
  })

  const [footerEnabled, _setFooterEnabled] = useState<boolean>(() => {
    const saved = getCookie(LAYOUT_FOOTER_ENABLED_COOKIE_NAME)
    return saved === undefined ? DEFAULT_FOOTER_ENABLED : saved !== 'false'
  })

  const [footerFixed, _setFooterFixed] = useState<boolean>(() => {
    const saved = getCookie(LAYOUT_FOOTER_FIXED_COOKIE_NAME)
    return saved === undefined ? DEFAULT_FOOTER_FIXED : saved !== 'false'
  })

  const [sidebarEnabled, _setSidebarEnabled] = useState<boolean>(() => {
    const saved = getCookie(LAYOUT_SIDEBAR_ENABLED_COOKIE_NAME)
    return saved === undefined ? DEFAULT_SIDEBAR_ENABLED : saved !== 'false'
  })

  const [sidebarWidth, _setSidebarWidth] = useState<number>(() =>
    parseSidebarWidth(getCookie(LAYOUT_SIDEBAR_WIDTH_COOKIE_NAME))
  )

  const [sidebarDraggable, _setSidebarDraggable] = useState<boolean>(() => {
    const saved = getCookie(LAYOUT_SIDEBAR_DRAGGABLE_COOKIE_NAME)
    return saved === undefined ? DEFAULT_SIDEBAR_DRAGGABLE : saved !== 'false'
  })

  const [sidebarCollapsed, _setSidebarCollapsed] = useState<boolean>(
    parseSidebarCollapsed
  )

  const [sidebarExpandOnHover, _setSidebarExpandOnHover] = useState<boolean>(
    () => {
      const saved = getCookie(LAYOUT_SIDEBAR_EXPAND_ON_HOVER_COOKIE_NAME)
      return saved === undefined
        ? DEFAULT_SIDEBAR_EXPAND_ON_HOVER
        : saved !== 'false'
    }
  )

  const [sidebarCollapsedShowTitle, _setSidebarCollapsedShowTitle] =
    useState<boolean>(() => {
      const saved = getCookie(LAYOUT_SIDEBAR_COLLAPSED_SHOW_TITLE_COOKIE_NAME)
      return saved === undefined
        ? DEFAULT_SIDEBAR_COLLAPSED_SHOW_TITLE
        : saved !== 'false'
    })

  const [sidebarCollapsedButton, _setSidebarCollapsedButton] =
    useState<boolean>(() => {
      const saved = getCookie(LAYOUT_SIDEBAR_COLLAPSED_BUTTON_COOKIE_NAME)
      return saved === undefined
        ? DEFAULT_SIDEBAR_COLLAPSED_BUTTON
        : saved !== 'false'
    })

  const [sidebarFixedButton, _setSidebarFixedButton] = useState<boolean>(() => {
    const saved = getCookie(LAYOUT_SIDEBAR_FIXED_BUTTON_COOKIE_NAME)
    return saved === undefined
      ? DEFAULT_SIDEBAR_FIXED_BUTTON
      : saved !== 'false'
  })

  const [autoActivateChild, _setAutoActivateChild] = useState<boolean>(() => {
    const saved = getCookie(LAYOUT_SIDEBAR_AUTO_ACTIVATE_CHILD_COOKIE_NAME)
    return saved === undefined
      ? DEFAULT_SIDEBAR_AUTO_ACTIVATE_CHILD
      : saved !== 'false'
  })

  const setLayoutType = (newLayoutType: LayoutType) => {
    _setLayoutType(newLayoutType)
    setCookie(LAYOUT_TYPE_COOKIE_NAME, newLayoutType, LAYOUT_COOKIE_MAX_AGE)
  }

  const setCollapsible = (newCollapsible: Collapsible) => {
    _setCollapsible(newCollapsible)
    setCookie(
      LAYOUT_COLLAPSIBLE_COOKIE_NAME,
      newCollapsible,
      LAYOUT_COOKIE_MAX_AGE
    )
  }

  const setVariant = (newVariant: Variant) => {
    _setVariant(newVariant)
    setCookie(LAYOUT_VARIANT_COOKIE_NAME, newVariant, LAYOUT_COOKIE_MAX_AGE)
  }

  const setContentCompact = (newContentCompact: ContentCompact) => {
    _setContentCompact(newContentCompact)
    setCookie(
      LAYOUT_CONTENT_COMPACT_COOKIE_NAME,
      newContentCompact,
      LAYOUT_COOKIE_MAX_AGE
    )
  }

  const setAccordion = (newAccordion: boolean) => {
    _setAccordion(newAccordion)
    setCookie(
      LAYOUT_ACCORDION_COOKIE_NAME,
      String(newAccordion),
      LAYOUT_COOKIE_MAX_AGE
    )
  }

  const setNavigationStyle = (newNavigationStyle: NavigationStyle) => {
    _setNavigationStyle(newNavigationStyle)
    setCookie(
      LAYOUT_NAVIGATION_STYLE_COOKIE_NAME,
      newNavigationStyle,
      LAYOUT_COOKIE_MAX_AGE
    )
  }

  const setNavigationSplit = (newNavigationSplit: boolean) => {
    _setNavigationSplit(newNavigationSplit)
    setCookie(
      LAYOUT_NAVIGATION_SPLIT_COOKIE_NAME,
      String(newNavigationSplit),
      LAYOUT_COOKIE_MAX_AGE
    )
  }

  const setFooterEnabled = (newFooterEnabled: boolean) => {
    _setFooterEnabled(newFooterEnabled)
    setCookie(
      LAYOUT_FOOTER_ENABLED_COOKIE_NAME,
      String(newFooterEnabled),
      LAYOUT_COOKIE_MAX_AGE
    )
  }

  const setFooterFixed = (newFooterFixed: boolean) => {
    _setFooterFixed(newFooterFixed)
    setCookie(
      LAYOUT_FOOTER_FIXED_COOKIE_NAME,
      String(newFooterFixed),
      LAYOUT_COOKIE_MAX_AGE
    )
  }

  const setSidebarEnabled = (newSidebarEnabled: boolean) => {
    _setSidebarEnabled(newSidebarEnabled)
    setCookie(
      LAYOUT_SIDEBAR_ENABLED_COOKIE_NAME,
      String(newSidebarEnabled),
      LAYOUT_COOKIE_MAX_AGE
    )
  }

  const setSidebarWidth = (newSidebarWidth: number) => {
    const width = clampSidebarWidth(newSidebarWidth)
    _setSidebarWidth(width)
    setCookie(
      LAYOUT_SIDEBAR_WIDTH_COOKIE_NAME,
      String(width),
      LAYOUT_COOKIE_MAX_AGE
    )
  }

  const setSidebarDraggable = (newSidebarDraggable: boolean) => {
    _setSidebarDraggable(newSidebarDraggable)
    setCookie(
      LAYOUT_SIDEBAR_DRAGGABLE_COOKIE_NAME,
      String(newSidebarDraggable),
      LAYOUT_COOKIE_MAX_AGE
    )
  }

  const setSidebarCollapsed = (newSidebarCollapsed: boolean) => {
    _setSidebarCollapsed(newSidebarCollapsed)
    setCookie(
      LAYOUT_SIDEBAR_COLLAPSED_COOKIE_NAME,
      String(newSidebarCollapsed),
      LAYOUT_COOKIE_MAX_AGE
    )
  }

  const setSidebarExpandOnHover = (newSidebarExpandOnHover: boolean) => {
    _setSidebarExpandOnHover(newSidebarExpandOnHover)
    setCookie(
      LAYOUT_SIDEBAR_EXPAND_ON_HOVER_COOKIE_NAME,
      String(newSidebarExpandOnHover),
      LAYOUT_COOKIE_MAX_AGE
    )
  }

  const setSidebarCollapsedShowTitle = (
    newSidebarCollapsedShowTitle: boolean
  ) => {
    _setSidebarCollapsedShowTitle(newSidebarCollapsedShowTitle)
    setCookie(
      LAYOUT_SIDEBAR_COLLAPSED_SHOW_TITLE_COOKIE_NAME,
      String(newSidebarCollapsedShowTitle),
      LAYOUT_COOKIE_MAX_AGE
    )
  }

  const setSidebarCollapsedButton = (newSidebarCollapsedButton: boolean) => {
    _setSidebarCollapsedButton(newSidebarCollapsedButton)
    setCookie(
      LAYOUT_SIDEBAR_COLLAPSED_BUTTON_COOKIE_NAME,
      String(newSidebarCollapsedButton),
      LAYOUT_COOKIE_MAX_AGE
    )
  }

  const setSidebarFixedButton = (newSidebarFixedButton: boolean) => {
    _setSidebarFixedButton(newSidebarFixedButton)
    setCookie(
      LAYOUT_SIDEBAR_FIXED_BUTTON_COOKIE_NAME,
      String(newSidebarFixedButton),
      LAYOUT_COOKIE_MAX_AGE
    )
  }

  const setAutoActivateChild = (newAutoActivateChild: boolean) => {
    _setAutoActivateChild(newAutoActivateChild)
    setCookie(
      LAYOUT_SIDEBAR_AUTO_ACTIVATE_CHILD_COOKIE_NAME,
      String(newAutoActivateChild),
      LAYOUT_COOKIE_MAX_AGE
    )
  }

  const resetLayout = () => {
    setLayoutType(DEFAULT_LAYOUT_TYPE)
    setCollapsible(DEFAULT_COLLAPSIBLE)
    setVariant(DEFAULT_VARIANT)
    setContentCompact(DEFAULT_CONTENT_COMPACT)
    setAccordion(DEFAULT_ACCORDION)
    setNavigationStyle(DEFAULT_NAVIGATION_STYLE)
    setNavigationSplit(DEFAULT_NAVIGATION_SPLIT)
    setFooterEnabled(DEFAULT_FOOTER_ENABLED)
    setFooterFixed(DEFAULT_FOOTER_FIXED)
    setSidebarEnabled(DEFAULT_SIDEBAR_ENABLED)
    setSidebarWidth(DEFAULT_SIDEBAR_WIDTH)
    setSidebarDraggable(DEFAULT_SIDEBAR_DRAGGABLE)
    setSidebarCollapsed(DEFAULT_SIDEBAR_COLLAPSED)
    setSidebarExpandOnHover(DEFAULT_SIDEBAR_EXPAND_ON_HOVER)
    setSidebarCollapsedShowTitle(DEFAULT_SIDEBAR_COLLAPSED_SHOW_TITLE)
    setSidebarCollapsedButton(DEFAULT_SIDEBAR_COLLAPSED_BUTTON)
    setSidebarFixedButton(DEFAULT_SIDEBAR_FIXED_BUTTON)
    setAutoActivateChild(DEFAULT_SIDEBAR_AUTO_ACTIVATE_CHILD)
  }

  const contextValue: LayoutContextType = {
    resetLayout,
    defaultLayoutType: DEFAULT_LAYOUT_TYPE,
    layoutType,
    setLayoutType,
    defaultCollapsible: DEFAULT_COLLAPSIBLE,
    collapsible,
    setCollapsible,
    defaultVariant: DEFAULT_VARIANT,
    variant,
    setVariant,
    defaultContentCompact: DEFAULT_CONTENT_COMPACT,
    contentCompact,
    setContentCompact,
    contentCompactWidth: CONTENT_COMPACT_WIDTH,
    defaultAccordion: DEFAULT_ACCORDION,
    accordion,
    setAccordion,
    defaultNavigationStyle: DEFAULT_NAVIGATION_STYLE,
    navigationStyle,
    setNavigationStyle,
    defaultNavigationSplit: DEFAULT_NAVIGATION_SPLIT,
    navigationSplit,
    setNavigationSplit,
    defaultFooterEnabled: DEFAULT_FOOTER_ENABLED,
    footerEnabled,
    setFooterEnabled,
    defaultFooterFixed: DEFAULT_FOOTER_FIXED,
    footerFixed,
    setFooterFixed,
    defaultSidebarEnabled: DEFAULT_SIDEBAR_ENABLED,
    sidebarEnabled,
    setSidebarEnabled,
    defaultSidebarWidth: DEFAULT_SIDEBAR_WIDTH,
    sidebarWidth,
    setSidebarWidth,
    defaultSidebarDraggable: DEFAULT_SIDEBAR_DRAGGABLE,
    sidebarDraggable,
    setSidebarDraggable,
    defaultSidebarCollapsed: DEFAULT_SIDEBAR_COLLAPSED,
    sidebarCollapsed,
    setSidebarCollapsed,
    defaultSidebarExpandOnHover: DEFAULT_SIDEBAR_EXPAND_ON_HOVER,
    sidebarExpandOnHover,
    setSidebarExpandOnHover,
    defaultSidebarCollapsedShowTitle: DEFAULT_SIDEBAR_COLLAPSED_SHOW_TITLE,
    sidebarCollapsedShowTitle,
    setSidebarCollapsedShowTitle,
    defaultSidebarCollapsedButton: DEFAULT_SIDEBAR_COLLAPSED_BUTTON,
    sidebarCollapsedButton,
    setSidebarCollapsedButton,
    defaultSidebarFixedButton: DEFAULT_SIDEBAR_FIXED_BUTTON,
    sidebarFixedButton,
    setSidebarFixedButton,
    defaultAutoActivateChild: DEFAULT_SIDEBAR_AUTO_ACTIVATE_CHILD,
    autoActivateChild,
    setAutoActivateChild,
  }

  return <LayoutContext value={contextValue}>{children}</LayoutContext>
}

// Define the hook for the provider
// eslint-disable-next-line react-refresh/only-export-components
export function useLayout() {
  const context = useContext(LayoutContext)
  if (!context) {
    throw new Error('useLayout must be used within a LayoutProvider')
  }
  return context
}

/**
 * Layout preset without requiring a provider. Components such as `Header` and
 * `Breadcrumb` are also rendered in isolated tests, where the default
 * `sidebar-nav` preset keeps the existing behaviour.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useLayoutType(): LayoutType {
  const context = useContext(LayoutContext)
  return context?.layoutType ?? DEFAULT_LAYOUT_TYPE
}

/**
 * `app.contentCompact` preference without requiring a provider, so `Page` and
 * `Main` can be rendered in isolated tests with the default wide layout.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useContentCompact(): ContentCompact {
  const context = useContext(LayoutContext)
  return context?.contentCompact ?? DEFAULT_CONTENT_COMPACT
}

/**
 * `navigation.split` preference without requiring a provider. Mirrors vben's
 * default so isolated component tests keep the split mixed menu.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useNavigationSplit(): boolean {
  const context = useContext(LayoutContext)
  return context?.navigationSplit ?? DEFAULT_NAVIGATION_SPLIT
}

/**
 * Layout preset that is actually rendered. Mirrors vben's `usePreferences`
 * `layout` computed value: every preset falls back to `sidebar-nav` on mobile.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useEffectiveLayoutType(): LayoutType {
  const layoutType = useLayoutType()
  const isMobile = useIsMobile()
  return isMobile ? 'sidebar-nav' : layoutType
}
