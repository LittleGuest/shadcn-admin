import { create } from 'zustand'

type MixedNavState = {
  selectedGroupTitle: string | null
  selectedAtPath: string | null
  selectedItemTitle: string | null
  lastVisitedByGroup: Record<string, string>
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
