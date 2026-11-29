import { create } from 'zustand'

/**
 * Selection state for the mixed navigation layouts. vben's mixed menu keeps
 * the currently selected root menu (and, for `header-mixed-nav`, the selected
 * second-level menu) in memory, so clicking a header menu switches the sidebar
 * without navigating. The selection is scoped to the path it was made on:
 * navigating elsewhere falls back to the menu that owns the route.
 */
type MixedNavState = {
  selectedGroupTitle: string | null
  selectedAtPath: string | null
  /** Selected second-level menu of `header-mixed-nav`. */
  selectedItemTitle: string | null
  /** Last visited route per root group, used by `sidebar.autoActivateChild`. */
  lastVisitedByGroup: Record<string, string>
  /** Last visited route per menu, used by `sidebar.autoActivateChild`. */
  lastVisitedByMenu: Record<string, string>
  selectGroup: (groupTitle: string, pathname: string) => void
  selectItem: (itemTitle: string, pathname: string) => void
  rememberGroupPath: (groupTitle: string, pathname: string) => void
  rememberMenuPath: (menuTitle: string, pathname: string) => void
  reset: () => void
}

export const useMixedNavStore = create<MixedNavState>()((set) => ({
  selectedGroupTitle: null,
  selectedAtPath: null,
  selectedItemTitle: null,
  lastVisitedByGroup: {},
  lastVisitedByMenu: {},
  selectGroup: (selectedGroupTitle, selectedAtPath) =>
    set({ selectedGroupTitle, selectedAtPath, selectedItemTitle: null }),
  selectItem: (selectedItemTitle, selectedAtPath) =>
    set({ selectedItemTitle, selectedAtPath }),
  rememberGroupPath: (groupTitle, pathname) =>
    set((state) => ({
      lastVisitedByGroup: {
        ...state.lastVisitedByGroup,
        [groupTitle]: pathname,
      },
    })),
  rememberMenuPath: (menuTitle, pathname) =>
    set((state) => ({
      lastVisitedByMenu: {
        ...state.lastVisitedByMenu,
        [menuTitle]: pathname,
      },
    })),
  reset: () =>
    set({
      selectedGroupTitle: null,
      selectedAtPath: null,
      selectedItemTitle: null,
      lastVisitedByGroup: {},
      lastVisitedByMenu: {},
    }),
}))
