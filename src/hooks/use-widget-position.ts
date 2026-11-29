import { useHeaderPreferenceStore } from '@/stores/header-preference-store'
import { useTabbarStore } from '@/stores/tabbar-store'
import type { WidgetPositionContext } from '@/stores/widget-preference-store'
import { useEffectiveLayoutType } from '@/context/layout-provider'
import { useIsMobile } from './use-mobile'

/**
 * Context used to resolve `auto` widget positions, mirroring vben's
 * `preferencesButtonPosition` fallback logic.
 */
export function useWidgetPositionContext(): WidgetPositionContext {
  const headerEnabled = useHeaderPreferenceStore((state) => state.enabled)
  const contentMaximized = useTabbarStore((state) => state.contentMaximized)
  const isMobile = useIsMobile()
  const layoutType = useEffectiveLayoutType()

  return {
    headerEnabled,
    contentMaximized,
    isMobile,
    isFullContent: layoutType === 'full-content',
  }
}
