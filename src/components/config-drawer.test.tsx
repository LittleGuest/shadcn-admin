import i18n from '@/locales/i18n'
import { clearCookies } from '@/test-utils/cookies'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, type RenderResult } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import {
  DEFAULT_APP_PREFERENCES,
  useAppPreferenceStore,
} from '@/stores/app-preference-store'
import {
  DEFAULT_BREADCRUMB_PREFERENCES,
  useBreadcrumbStore,
} from '@/stores/breadcrumb-store'
import {
  DEFAULT_HEADER_PREFERENCES,
  useHeaderPreferenceStore,
} from '@/stores/header-preference-store'
import {
  DEFAULT_PREFERENCES_EXTENSION,
  usePreferencesExtensionStore,
} from '@/stores/preferences-extension-store'
import {
  DEFAULT_SHORTCUT_KEYS_PREFERENCES,
  useShortcutKeysStore,
} from '@/stores/shortcut-keys-store'
import {
  DEFAULT_TABBAR_PREFERENCES,
  useTabbarPreferenceStore,
} from '@/stores/tabbar-preference-store'
import {
  DEFAULT_THEME_PREFERENCES,
  useThemePreferenceStore,
} from '@/stores/theme-preference-store'
import { getSystemTimezone, useTimezoneStore } from '@/stores/timezone-store'
import {
  DEFAULT_TRANSITION_PREFERENCES,
  useTransitionStore,
} from '@/stores/transition-store'
import { useWatermarkStore } from '@/stores/watermark-store'
import {
  DEFAULT_WIDGET_PREFERENCES,
  useWidgetPreferenceStore,
} from '@/stores/widget-preference-store'
import { getCookie, setCookie } from '@/lib/cookies'
import { DirectionProvider } from '@/context/direction-provider'
import { LayoutProvider } from '@/context/layout-provider'
import { ThemeProvider } from '@/context/theme-provider'
import { SidebarProvider } from '@/components/ui/sidebar'
import { ConfigDrawer } from './config-drawer'

async function renderConfigDrawer({
  sidebarDefaultOpen = true,
}: {
  sidebarDefaultOpen?: boolean
} = {}) {
  return await render(
    <DirectionProvider>
      <ThemeProvider>
        <LayoutProvider>
          <SidebarProvider defaultOpen={sidebarDefaultOpen}>
            <ConfigDrawer />
          </SidebarProvider>
        </LayoutProvider>
      </ThemeProvider>
    </DirectionProvider>
  )
}

async function openDrawer(screen: RenderResult) {
  await userEvent.click(
    screen.getByRole('button', { name: /^Open theme settings$/i })
  )
  await expect
    .element(screen.getByText(/^Theme Settings$/i))
    .toBeInTheDocument()
}

type SettingsTab =
  | 'Appearance'
  | 'Layout'
  | 'Shortcut Keys'
  | 'General'
  | 'Antd Extension'

async function openTab(screen: RenderResult, name: SettingsTab) {
  await userEvent.click(screen.getByRole('tab', { name }))
}

describe('ConfigDrawer (integration)', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    clearCookies()

    localStorage.removeItem('breadcrumb-preference-storage')
    useBreadcrumbStore.setState({ ...DEFAULT_BREADCRUMB_PREFERENCES })

    localStorage.removeItem('app-preference-storage')
    useAppPreferenceStore.setState({ ...DEFAULT_APP_PREFERENCES })

    localStorage.removeItem('header-preference-storage')
    useHeaderPreferenceStore.setState({ ...DEFAULT_HEADER_PREFERENCES })

    localStorage.removeItem('tabbar-preference-storage')
    useTabbarPreferenceStore.setState({ ...DEFAULT_TABBAR_PREFERENCES })

    localStorage.removeItem('transition-preference-storage')
    useTransitionStore.setState({ ...DEFAULT_TRANSITION_PREFERENCES })

    localStorage.removeItem('shortcut-keys-preference-storage')
    useShortcutKeysStore.setState({ ...DEFAULT_SHORTCUT_KEYS_PREFERENCES })

    localStorage.removeItem('theme-preference-storage')
    useThemePreferenceStore.setState({ ...DEFAULT_THEME_PREFERENCES })

    localStorage.removeItem('timezone-storage')
    useTimezoneStore.setState({ timezone: getSystemTimezone() })

    document.documentElement.classList.remove(
      'light',
      'dark',
      'grayscale-mode',
      'invert-mode'
    )
    document.documentElement.removeAttribute('dir')
  })

  it('opens the drawer and renders the sections', async () => {
    const screen = await renderConfigDrawer()

    await openDrawer(screen)

    const drawer = screen.getByRole('dialog', { name: /theme settings/i })

    await expect.element(drawer).toBeInTheDocument()

    await expect
      .element(screen.getByRole('tab', { name: /^appearance$/i }))
      .toHaveAttribute('aria-selected', 'true')
    await expect
      .element(screen.getByRole('tab', { name: /^layout$/i }))
      .toBeInTheDocument()
    await expect
      .element(screen.getByRole('tab', { name: /^shortcut keys$/i }))
      .toBeInTheDocument()
    await expect
      .element(screen.getByRole('tab', { name: /^general$/i }))
      .toBeInTheDocument()

    await expect.element(drawer.getByText(/^Theme$/i)).toBeInTheDocument()
    await expect.element(drawer.getByText(/^Radius$/i)).toBeInTheDocument()

    await openTab(screen, 'Layout')
    await expect
      .element(drawer.getByRole('switch', { name: /^show sidebar$/i }))
      .toBeInTheDocument()
    await expect
      .element(drawer.getByRole('radio', { name: /select vertical/i }))
      .toBeInTheDocument()
    await expect
      .element(drawer.getByRole('switch', { name: /sidebar accordion menu/i }))
      .toBeInTheDocument()

    await openTab(screen, 'Shortcut Keys')
    await expect
      .element(drawer.getByRole('switch', { name: /^enable shortcuts$/i }))
      .toBeInTheDocument()

    await openTab(screen, 'General')
    await expect
      .element(drawer.getByRole('combobox', { name: /select timezone/i }))
      .toBeInTheDocument()

    await expect
      .element(
        screen.getByRole('button', {
          name: /reset all settings to default values/i,
        })
      )
      .toBeInTheDocument()
    await expect
      .element(screen.getByRole('button', { name: /copy preferences/i }))
      .toBeInTheDocument()
    await expect
      .element(screen.getByRole('button', { name: /clear cache and logout/i }))
      .toBeInTheDocument()
  })

  describe('theme preference', () => {
    it('applies light theme to <html> and cookie', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await userEvent.click(
        screen.getByRole('radio', { name: /select light/i })
      )
      await vi.waitFor(() =>
        expect(document.documentElement.classList.contains('light')).toBe(true)
      )
      expect(getCookie('vite-ui-theme')).toBe('light')
    })

    it('applies dark theme to <html> and cookie', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await userEvent.click(screen.getByRole('radio', { name: /select dark/i }))
      await vi.waitFor(() =>
        expect(document.documentElement.classList.contains('dark')).toBe(true)
      )
      expect(getCookie('vite-ui-theme')).toBe('dark')
    })

    it('applies system theme: stores cookie and applies a resolved light or dark class', async () => {
      setCookie('vite-ui-theme', 'light')

      const screen = await renderConfigDrawer()
      await openDrawer(screen)

      await userEvent.click(
        screen.getByRole('radio', { name: /select system/i })
      )
      await vi.waitFor(() => expect(getCookie('vite-ui-theme')).toBe('system'))
      await vi.waitFor(() => {
        const root = document.documentElement
        const hasLight = root.classList.contains('light')
        const hasDark = root.classList.contains('dark')
        expect(hasLight !== hasDark).toBe(true)
      })
    })
  })

  describe('semi dark theme preference', () => {
    it('toggles semi dark sidebar / header and resets them', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)

      await userEvent.click(
        screen.getByRole('switch', { name: /^semi dark sidebar$/i })
      )
      await userEvent.click(
        screen.getByRole('switch', { name: /^semi dark header$/i })
      )

      await vi.waitFor(() => {
        expect(useThemePreferenceStore.getState().semiDarkSidebar).toBe(true)
        expect(useThemePreferenceStore.getState().semiDarkHeader).toBe(true)
      })

      await userEvent.click(
        screen.getByRole('button', {
          name: /reset theme preference to default/i,
        })
      )

      await vi.waitFor(() => {
        expect(useThemePreferenceStore.getState().semiDarkSidebar).toBe(false)
        expect(useThemePreferenceStore.getState().semiDarkHeader).toBe(false)
      })
    })

    it('disables the semi dark switches while the dark theme is selected', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)

      await userEvent.click(screen.getByRole('radio', { name: /select dark/i }))

      await expect
        .element(screen.getByRole('switch', { name: /^semi dark sidebar$/i }))
        .toBeDisabled()
      await expect
        .element(screen.getByRole('switch', { name: /^semi dark header$/i }))
        .toBeDisabled()
    })

    it('enables the semi dark submenu switch only for the two-column layout', async () => {
      setCookie('layout_type', 'sidebar-mixed-nav')

      const screen = await renderConfigDrawer()
      await openDrawer(screen)

      const subSwitch = screen.getByRole('switch', {
        name: /^semi dark submenu$/i,
      })
      await expect.element(subSwitch).toBeDisabled()

      await userEvent.click(
        screen.getByRole('switch', { name: /^semi dark sidebar$/i })
      )

      await vi.waitFor(() => expect(subSwitch).not.toBeDisabled())

      await userEvent.click(subSwitch)
      await vi.waitFor(() =>
        expect(useThemePreferenceStore.getState().semiDarkSidebarSub).toBe(true)
      )
    })

    it('keeps the semi dark submenu switch disabled outside the two-column layout', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)

      await userEvent.click(
        screen.getByRole('switch', { name: /^semi dark sidebar$/i })
      )
      await vi.waitFor(() =>
        expect(useThemePreferenceStore.getState().semiDarkSidebar).toBe(true)
      )

      await expect
        .element(screen.getByRole('switch', { name: /^semi dark submenu$/i }))
        .toBeDisabled()
    })
  })

  describe('font size preference', () => {
    it('updates the font size through the number field', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)

      await userEvent.fill(
        screen.getByRole('spinbutton', { name: /^font size$/i }),
        '20'
      )

      await vi.waitFor(() => expect(getCookie('vite-ui-font-size')).toBe('20'))
      await vi.waitFor(() =>
        expect(
          document.documentElement.style.getPropertyValue('--font-size-base')
        ).toBe('20px')
      )
    })

    it('resets the font size via the section control', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)

      await userEvent.fill(
        screen.getByRole('spinbutton', { name: /^font size$/i }),
        '20'
      )
      await vi.waitFor(() => expect(getCookie('vite-ui-font-size')).toBe('20'))

      await userEvent.click(
        screen.getByRole('button', { name: /reset font size to default/i })
      )

      await vi.waitFor(() =>
        expect(getCookie('vite-ui-font-size')).toBeUndefined()
      )
      await vi.waitFor(() =>
        expect(
          document.documentElement.style.getPropertyValue('--font-size-base')
        ).toBe('16px')
      )
    })
  })

  describe('layout mode', () => {
    it('switches to header nav and resets to the default sidebar layout', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      await userEvent.click(
        screen.getByRole('radio', { name: /select horizontal/i })
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_type')).toBe('header-nav')
      )

      await userEvent.click(
        screen.getByRole('button', {
          name: /reset layout mode to default/i,
        })
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_type')).toBe('sidebar-nav')
      )
    })

    it('switches to the header sidebar layout', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      await userEvent.click(
        screen.getByRole('radio', { name: /select header vertical/i })
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_type')).toBe('header-sidebar-nav')
      )
    })

    it('switches to the header two column layout', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      await userEvent.click(
        screen.getByRole('radio', { name: /select header two column/i })
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_type')).toBe('header-mixed-nav')
      )
    })

    it('renders the vben preset grid with captions and tips', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      const labels = [
        'Vertical',
        'Two Column',
        'Horizontal',
        'Header Vertical',
        'Mixed Menu',
        'Header Two Column',
        'Full Content',
      ]

      for (const label of labels) {
        await expect
          .element(
            screen.getByRole('radio', {
              name: new RegExp(`^select ${label}$`, 'i'),
            })
          )
          .toBeInTheDocument()
      }

      const group = screen
        .getByRole('radiogroup', { name: /select layout mode/i })
        .element()
      expect(group.className).toContain('flex-wrap')
      expect(
        group.querySelectorAll('[data-slot="preference-tip"]')
      ).toHaveLength(7)
      expect(
        screen.getByRole('radio', { name: /^select vertical$/i }).element()
          .className
      ).toContain('w-25')

      expect(
        document.querySelector('[role="radio"][aria-label^="Select floating"]')
      ).toBeNull()
      expect(
        document.querySelector(
          '[role="radio"][aria-label^="Select full layout"]'
        )
      ).toBeNull()
    })
  })

  describe('header preferences', () => {
    it('selects the header menu alignment and resets it via the section control', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      await userEvent.click(screen.getByRole('button', { name: /^center$/i }))
      await vi.waitFor(() =>
        expect(useHeaderPreferenceStore.getState().menuAlign).toBe('center')
      )

      await userEvent.click(
        screen.getByRole('button', {
          name: /reset header preferences to default/i,
        })
      )
      await vi.waitFor(() =>
        expect(useHeaderPreferenceStore.getState().menuAlign).toBe('start')
      )
    })
  })

  describe('sidebar preferences', () => {
    it('toggles sidebar visibility and resets it via the section control', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      const widthInput = screen.getByRole('spinbutton', {
        name: /^sidebar width$/i,
      })
      await expect.element(widthInput).toBeEnabled()

      await userEvent.click(
        screen.getByRole('switch', { name: /^show sidebar$/i })
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_sidebar_enabled')).toBe('false')
      )
      await expect.element(widthInput).toBeDisabled()

      await userEvent.click(
        screen.getByRole('button', {
          name: /reset sidebar preferences to default/i,
        })
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_sidebar_enabled')).toBe('true')
      )
      await expect.element(widthInput).toBeEnabled()
    })

    it('collapses the sidebar and enables expand on hover', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      const expandOnHover = screen.getByRole('switch', {
        name: /^expand on hover$/i,
      })
      await expect.element(expandOnHover).toBeDisabled()

      await userEvent.click(
        screen.getByRole('switch', { name: /^collapse sidebar$/i })
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_sidebar_collapsed')).toBe('true')
      )
      await expect.element(expandOnHover).toBeEnabled()

      await userEvent.click(expandOnHover)
      await vi.waitFor(() =>
        expect(getCookie('layout_sidebar_expand_on_hover')).toBe('false')
      )
    })

    it('shows menu titles while the sidebar is collapsed', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      const showTitle = screen.getByRole('switch', {
        name: /^show menu title$/i,
      })
      await expect.element(showTitle).toBeDisabled()

      await userEvent.click(
        screen.getByRole('switch', { name: /^collapse sidebar$/i })
      )
      await expect.element(showTitle).toBeEnabled()

      await userEvent.click(showTitle)
      await vi.waitFor(() =>
        expect(getCookie('layout_sidebar_collapsed_show_title')).toBe('true')
      )
    })

    it('enables auto activate submenu only for the mixed layout', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      const autoActivateChild = screen.getByRole('switch', {
        name: /^auto activate submenu$/i,
      })
      await expect.element(autoActivateChild).toBeDisabled()

      await userEvent.click(
        screen.getByRole('radio', { name: /^select mixed menu$/i })
      )
      await expect.element(autoActivateChild).toBeEnabled()

      await userEvent.click(autoActivateChild)
      await vi.waitFor(() =>
        expect(getCookie('layout_sidebar_auto_activate_child')).toBe('true')
      )
    })

    it('updates the sidebar width and clamps it to the allowed range', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      await userEvent.fill(
        screen.getByRole('spinbutton', { name: /^sidebar width$/i }),
        '200'
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_sidebar_width')).toBe('200')
      )

      await userEvent.fill(
        screen.getByRole('spinbutton', { name: /^sidebar width$/i }),
        '999'
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_sidebar_width')).toBe('320')
      )
    })

    it('toggles the sidebar action buttons', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      const collapseButton = screen.getByRole('button', {
        name: /^collapse button$/i,
      })
      await expect
        .element(collapseButton)
        .toHaveAttribute('aria-pressed', 'true')

      await userEvent.click(collapseButton)
      await vi.waitFor(() =>
        expect(getCookie('layout_sidebar_collapsed_button')).toBe('false')
      )

      const fixedButton = screen.getByRole('button', {
        name: /^fixed button$/i,
      })
      await userEvent.click(fixedButton)
      await vi.waitFor(() =>
        expect(getCookie('layout_sidebar_fixed_button')).toBe('false')
      )
    })
  })

  describe('content width', () => {
    it('selecting compact updates layout_content_compact cookie', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      await userEvent.click(
        screen.getByRole('radio', {
          name: /select compact content width/i,
        })
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_content_compact')).toBe('compact')
      )
    })

    it('resets content width via section control after choosing compact', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      await userEvent.click(
        screen.getByRole('radio', {
          name: /select compact content width/i,
        })
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_content_compact')).toBe('compact')
      )

      await userEvent.click(
        screen.getByRole('button', {
          name: /reset content width to default/i,
        })
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_content_compact')).toBe('wide')
      )
    })
  })

  describe('navigation accordion', () => {
    it('disables accordion via the switch and updates layout_accordion cookie', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      await userEvent.click(
        screen.getByRole('switch', { name: /sidebar accordion menu/i })
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_accordion')).toBe('false')
      )
    })

    it('resets accordion via section control after disabling it', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      await userEvent.click(
        screen.getByRole('switch', { name: /sidebar accordion menu/i })
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_accordion')).toBe('false')
      )

      await userEvent.click(
        screen.getByRole('button', {
          name: /reset navigation to default/i,
        })
      )
      await vi.waitFor(() => expect(getCookie('layout_accordion')).toBe('true'))
    })
  })

  describe('navigation menu style', () => {
    it('switches the menu style to plain and updates the cookie', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      await userEvent.click(
        screen
          .getByRole('group', { name: /menu style/i })
          .getByRole('button', { name: /^plain$/i })
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_navigation_style')).toBe('plain')
      )
    })

    it('resets the menu style via the section control', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      await userEvent.click(
        screen
          .getByRole('group', { name: /menu style/i })
          .getByRole('button', { name: /^plain$/i })
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_navigation_style')).toBe('plain')
      )

      await userEvent.click(
        screen.getByRole('button', {
          name: /reset navigation to default/i,
        })
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_navigation_style')).toBe('rounded')
      )
    })
  })

  describe('navigation split', () => {
    it('disables the split switch outside the mixed navigation layout', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      expect(screen.getByRole('switch', { name: /split menu/i })).toBeDisabled()
    })

    it('disables the split menu in mixed-nav and updates the cookie', async () => {
      setCookie('layout_type', 'mixed-nav')
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      const split = screen.getByRole('switch', { name: /split menu/i })
      expect(split).not.toBeDisabled()

      await userEvent.click(split)
      await vi.waitFor(() =>
        expect(getCookie('layout_navigation_split')).toBe('false')
      )
    })
  })

  describe('sections disabled by the current layout', () => {
    it('disables the whole sidebar block for layouts without a sidebar', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      const showSidebar = screen.getByRole('switch', {
        name: /^show sidebar$/i,
      })
      const sidebarWidth = screen.getByRole('spinbutton', {
        name: /^sidebar width$/i,
      })
      await expect.element(showSidebar).toBeEnabled()

      await userEvent.click(
        screen.getByRole('radio', { name: /^select horizontal$/i })
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_type')).toBe('header-nav')
      )

      await expect.element(showSidebar).toBeDisabled()
      await expect.element(sidebarWidth).toBeDisabled()
      expect(
        showSidebar
          .element()
          .closest('[data-slot="preference-row"]')
          ?.getAttribute('data-disabled')
      ).toBe('true')

      await expect
        .element(screen.getByRole('button', { name: /^collapse button$/i }))
        .toBeEnabled()

      await userEvent.click(
        screen.getByRole('radio', { name: /^select two column$/i })
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_type')).toBe('sidebar-mixed-nav')
      )
      await expect.element(showSidebar).toBeEnabled()
    })

    it('disables the header and navigation blocks for full content', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      await userEvent.click(
        screen.getByRole('radio', { name: /^select full content$/i })
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_type')).toBe('full-content')
      )

      await expect
        .element(screen.getByRole('switch', { name: /^show header$/i }))
        .toBeDisabled()
      await expect
        .element(
          screen.getByRole('switch', { name: /^sidebar accordion menu$/i })
        )
        .toBeDisabled()
      await expect
        .element(screen.getByRole('switch', { name: /^split menu$/i }))
        .toBeDisabled()

      expect(
        screen
          .getByRole('group', { name: /^menu style$/i })
          .element()
          .closest('[data-slot="preference-row"]')
          ?.getAttribute('data-disabled')
      ).toBe('true')
    })

    it('disables the breadcrumb block when the preset hides it', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      const showBreadcrumb = screen.getByRole('switch', {
        name: /^show breadcrumb$/i,
      })
      const showHeader = screen.getByRole('switch', { name: /^show header$/i })

      await expect.element(showBreadcrumb).toBeEnabled()

      await userEvent.click(showHeader)
      await expect.element(showBreadcrumb).toBeDisabled()

      await userEvent.click(showHeader)
      await expect.element(showBreadcrumb).toBeEnabled()

      await userEvent.click(
        screen.getByRole('radio', { name: /^select horizontal$/i })
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_type')).toBe('header-nav')
      )
      await expect.element(showBreadcrumb).toBeDisabled()
    })
  })

  describe('section reset buttons', () => {
    it('resets theme via section control after choosing dark', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)

      await userEvent.click(screen.getByRole('radio', { name: /select dark/i }))
      await vi.waitFor(() => expect(getCookie('vite-ui-theme')).toBe('dark'))

      await userEvent.click(
        screen.getByRole('button', {
          name: /reset theme preference to default/i,
        })
      )
      await vi.waitFor(() => expect(getCookie('vite-ui-theme')).toBe('system'))
    })
  })

  describe('breadcrumb preference', () => {
    it('toggles breadcrumb visibility and dependent switches', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      const iconSwitch = screen.getByRole('switch', {
        name: /show breadcrumb icon/i,
      })
      await expect.element(iconSwitch).toBeEnabled()

      await userEvent.click(
        screen.getByRole('switch', { name: /^show breadcrumb$/i })
      )
      await vi.waitFor(() =>
        expect(useBreadcrumbStore.getState().enabled).toBe(false)
      )
      await expect.element(iconSwitch).toBeDisabled()
    })

    it('switches the breadcrumb style to background', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      await userEvent.click(
        screen.getByRole('button', { name: /^background$/i })
      )
      await vi.waitFor(() =>
        expect(useBreadcrumbStore.getState().styleType).toBe('background')
      )
    })
  })

  describe('dynamic title preference', () => {
    it('toggles dynamic title and resets it via the section control', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'General')

      const toggle = screen.getByRole('switch', {
        name: /enable dynamic title/i,
      })
      await expect.element(toggle).toBeChecked()

      await userEvent.click(toggle)
      await vi.waitFor(() =>
        expect(useAppPreferenceStore.getState().dynamicTitle).toBe(false)
      )

      await userEvent.click(
        screen.getByRole('button', {
          name: /reset dynamic title to default/i,
        })
      )
      await vi.waitFor(() =>
        expect(useAppPreferenceStore.getState().dynamicTitle).toBe(true)
      )
    })
  })

  describe('check updates preference', () => {
    it('toggles update checks and resets via the section control', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'General')

      const toggle = screen.getByRole('switch', {
        name: /enable update checks/i,
      })
      await expect.element(toggle).toBeChecked()

      await userEvent.click(toggle)
      await vi.waitFor(() =>
        expect(useAppPreferenceStore.getState().enableCheckUpdates).toBe(false)
      )

      await userEvent.click(
        screen.getByRole('button', {
          name: /reset update checks to default/i,
        })
      )
      await vi.waitFor(() =>
        expect(useAppPreferenceStore.getState().enableCheckUpdates).toBe(true)
      )
    })
  })

  describe('access mode preference', () => {
    it('switches between frontend and mixed and resets to the default', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'General')

      expect(useAppPreferenceStore.getState().accessMode).toBe('backend')

      await userEvent.click(screen.getByRole('button', { name: /^mixed$/i }))
      await vi.waitFor(() =>
        expect(useAppPreferenceStore.getState().accessMode).toBe('mixed')
      )

      await userEvent.click(
        screen.getByRole('button', {
          name: /reset access control mode to default/i,
        })
      )
      await vi.waitFor(() =>
        expect(useAppPreferenceStore.getState().accessMode).toBe('backend')
      )
    })
  })

  describe('login expired mode preference', () => {
    it('switches between page and modal and resets to the default', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'General')

      expect(useAppPreferenceStore.getState().loginExpiredMode).toBe('page')

      await userEvent.click(screen.getByRole('button', { name: /^modal$/i }))
      await vi.waitFor(() =>
        expect(useAppPreferenceStore.getState().loginExpiredMode).toBe('modal')
      )

      await userEvent.click(
        screen.getByRole('button', {
          name: /reset login expiry mode to default/i,
        })
      )
      await vi.waitFor(() =>
        expect(useAppPreferenceStore.getState().loginExpiredMode).toBe('page')
      )
    })
  })

  describe('copy preferences button preference', () => {
    it('hides the copy button and resets via the section control', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'General')

      const toggle = screen.getByRole('switch', {
        name: /show copy preferences button/i,
      })
      await expect.element(toggle).toBeChecked()

      await userEvent.click(toggle)
      await vi.waitFor(() =>
        expect(useAppPreferenceStore.getState().enableCopyPreferences).toBe(
          false
        )
      )
      await expect
        .element(screen.getByRole('button', { name: /^copy preferences$/i }))
        .not.toBeInTheDocument()

      await userEvent.click(
        screen.getByRole('button', {
          name: /reset copy preferences button visibility to default/i,
        })
      )
      await vi.waitFor(() =>
        expect(useAppPreferenceStore.getState().enableCopyPreferences).toBe(
          true
        )
      )
      await expect
        .element(screen.getByRole('button', { name: /^copy preferences$/i }))
        .toBeInTheDocument()
    })
  })

  describe('sticky preferences navigation bar', () => {
    it('toggles the sticky tab bar from the drawer header', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)

      const tabList = document.querySelector('[data-slot="tabs-list"]')
      expect(tabList?.parentElement?.className).toContain('sticky')

      await userEvent.click(
        screen.getByRole('button', {
          name: /disable sticky preferences navigation bar/i,
        })
      )

      await vi.waitFor(() =>
        expect(
          useAppPreferenceStore.getState().enableStickyPreferencesNavigationBar
        ).toBe(false)
      )
      expect(tabList?.parentElement?.className).not.toContain('sticky')

      await userEvent.click(
        screen.getByRole('button', {
          name: /enable sticky preferences navigation bar/i,
        })
      )

      await vi.waitFor(() =>
        expect(
          useAppPreferenceStore.getState().enableStickyPreferencesNavigationBar
        ).toBe(true)
      )
      expect(tabList?.parentElement?.className).toContain('sticky')
    })
  })

  describe('timezone preference', () => {
    it('changes the timezone and resets it via the section control', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'General')

      await userEvent.click(
        screen.getByRole('combobox', { name: /select timezone/i })
      )
      await userEvent.click(screen.getByRole('option', { name: /Asia\/Tokyo/ }))
      await vi.waitFor(() =>
        expect(useTimezoneStore.getState().timezone).toBe('Asia/Tokyo')
      )

      await userEvent.click(
        screen.getByRole('button', {
          name: /reset timezone to default/i,
        })
      )
      await vi.waitFor(() =>
        expect(useTimezoneStore.getState().timezone).toBe(getSystemTimezone())
      )
    })
  })

  describe('tabbar preference', () => {
    it('toggles tab persistence and visit history', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      await userEvent.click(
        screen.getByRole('switch', { name: /keep tabs after refresh/i })
      )
      await vi.waitFor(() =>
        expect(useTabbarPreferenceStore.getState().persist).toBe(false)
      )

      await userEvent.click(
        screen.getByRole('switch', { name: /remember visit history/i })
      )
      await vi.waitFor(() =>
        expect(useTabbarPreferenceStore.getState().visitHistory).toBe(false)
      )
    })

    it('updates the maximum open tab count', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      await userEvent.fill(
        screen.getByRole('spinbutton', { name: /max open tabs/i }),
        '8'
      )
      await vi.waitFor(() =>
        expect(useTabbarPreferenceStore.getState().maxCount).toBe(8)
      )
    })

    it('switches the tab style', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      await userEvent.click(
        screen.getByRole('combobox', { name: /select tab style/i })
      )
      await userEvent.click(screen.getByRole('option', { name: /^card$/i }))
      await vi.waitFor(() =>
        expect(useTabbarPreferenceStore.getState().styleType).toBe('card')
      )
    })

    it('matches vben row order and keeps the style select enabled', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      const tabbarGroup = document.querySelector(
        '[role="group"]:has(> [data-key="styleType"])'
      )
      expect(tabbarGroup).not.toBeNull()

      expect(
        Array.from(
          tabbarGroup?.querySelectorAll('[data-slot="preference-row"]') ?? []
        ).map((row) => row.getAttribute('data-key'))
      ).toEqual([
        'enabled',
        'persist',
        'visitHistory',
        'maxCount',
        'draggable',
        'wheelable',
        'middleClickToClose',
        'showIcon',
        'showMore',
        'showMaximize',
        'styleType',
      ])

      expect(document.querySelector('[data-key="showRefresh"]')).toBeNull()

      await userEvent.click(
        screen.getByRole('switch', { name: /show tabbar/i })
      )
      await vi.waitFor(() =>
        expect(useTabbarPreferenceStore.getState().enabled).toBe(false)
      )
      expect(
        screen.getByRole('combobox', { name: /select tab style/i })
      ).not.toBeDisabled()
    })
  })

  describe('shortcut keys preference', () => {
    it('toggles a shortcut and disables the dependent switches', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Shortcut Keys')

      await userEvent.click(
        screen.getByRole('switch', { name: /global search/i })
      )
      await vi.waitFor(() =>
        expect(useShortcutKeysStore.getState().globalSearch).toBe(false)
      )
      expect(useShortcutKeysStore.getState().enabled).toBe(true)

      await userEvent.click(
        screen.getByRole('switch', { name: /enable shortcuts/i })
      )
      await vi.waitFor(() =>
        expect(useShortcutKeysStore.getState().enabled).toBe(false)
      )
      await expect
        .element(screen.getByRole('switch', { name: /sign out/i }))
        .toBeDisabled()
    })

    it('resets shortcut keys via the section control', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Shortcut Keys')

      await userEvent.click(
        screen.getByRole('switch', { name: /enable shortcuts/i })
      )
      await vi.waitFor(() =>
        expect(useShortcutKeysStore.getState().enabled).toBe(false)
      )

      await userEvent.click(
        screen.getByRole('button', {
          name: /reset shortcut keys to default/i,
        })
      )
      await vi.waitFor(() =>
        expect(useShortcutKeysStore.getState().enabled).toBe(true)
      )
    })

    it('only closes the drawer with Escape when the escape shortcut is enabled', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      const drawer = screen.getByRole('dialog', { name: /theme settings/i })

      await userEvent.keyboard('{Escape}')
      await expect.element(drawer).toBeInTheDocument()
      expect(useShortcutKeysStore.getState().globalEscape).toBe(false)

      await openTab(screen, 'Shortcut Keys')
      await userEvent.click(
        screen.getByRole('switch', { name: /close current window/i })
      )
      await vi.waitFor(() =>
        expect(useShortcutKeysStore.getState().globalEscape).toBe(true)
      )

      await userEvent.keyboard('{Escape}')
      await expect.element(drawer).not.toBeInTheDocument()
    })
  })

  describe('animation preference', () => {
    it('toggles the loading indicators and page transition', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'General')

      await userEvent.click(
        screen.getByRole('switch', { name: /show progress bar/i })
      )
      await vi.waitFor(() =>
        expect(useTransitionStore.getState().progress).toBe(false)
      )

      await userEvent.click(
        screen.getByRole('switch', { name: /show loading spinner/i })
      )
      await vi.waitFor(() =>
        expect(useTransitionStore.getState().loading).toBe(false)
      )

      await userEvent.click(
        screen.getByRole('switch', { name: /enable page transition/i })
      )
      await vi.waitFor(() =>
        expect(useTransitionStore.getState().enabled).toBe(false)
      )
      await expect
        .element(screen.getByRole('button', { name: /fade up/i }))
        .not.toBeInTheDocument()
    })

    it('selects a transition preset and resets it via the section control', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'General')

      await userEvent.click(screen.getByRole('button', { name: /fade up/i }))
      await vi.waitFor(() =>
        expect(useTransitionStore.getState().name).toBe('fade-up')
      )

      await userEvent.click(
        screen.getByRole('button', {
          name: /reset animation preferences to default/i,
        })
      )
      await vi.waitFor(() =>
        expect(useTransitionStore.getState().name).toBe('fade-slide')
      )
    })
  })

  describe('footer preference', () => {
    it('toggles footer visibility and fixed mode', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)
      await openTab(screen, 'Layout')

      const companyInput = screen.getByRole('textbox', {
        name: /company name/i,
      })
      await expect.element(companyInput).toBeDisabled()

      await userEvent.click(
        screen.getByRole('switch', { name: /show footer/i })
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_footer_enabled')).toBe('true')
      )

      await expect.element(companyInput).toBeEnabled()

      await userEvent.click(
        screen.getByRole('switch', { name: /fixed at bottom/i })
      )
      await vi.waitFor(() =>
        expect(getCookie('layout_footer_fixed')).toBe('true')
      )
    })
  })

  describe('color mode preference', () => {
    it('toggles gray / weak mode filters on <html> and resets them', async () => {
      const screen = await renderConfigDrawer()
      await openDrawer(screen)

      await userEvent.click(
        screen.getByRole('switch', { name: /^gray mode$/i })
      )
      await userEvent.click(
        screen.getByRole('switch', { name: /^weak mode$/i })
      )

      await vi.waitFor(() => {
        const root = document.documentElement
        expect(root.classList.contains('grayscale-mode')).toBe(true)
        expect(root.classList.contains('invert-mode')).toBe(true)
      })
      expect(getCookie('vite-ui-gray-mode')).toBe('true')
      expect(getCookie('vite-ui-weak-mode')).toBe('true')

      await userEvent.click(
        screen.getByRole('button', { name: /reset color mode to default/i })
      )

      await vi.waitFor(() => {
        const root = document.documentElement
        expect(root.classList.contains('grayscale-mode')).toBe(false)
        expect(root.classList.contains('invert-mode')).toBe(false)
      })
      await vi.waitFor(() =>
        expect(getCookie('vite-ui-gray-mode')).toBeUndefined()
      )
      await vi.waitFor(() =>
        expect(getCookie('vite-ui-weak-mode')).toBeUndefined()
      )
    })
  })

  it('reset restores defaults across theme and layout', async () => {
    const screen = await renderConfigDrawer({ sidebarDefaultOpen: true })

    await openDrawer(screen)

    await userEvent.click(screen.getByRole('radio', { name: /select dark/i }))
    await openTab(screen, 'Layout')
    await userEvent.click(
      screen.getByRole('radio', { name: /select horizontal/i })
    )
    await userEvent.click(
      screen.getByRole('radio', { name: /select compact content width/i })
    )

    await vi.waitFor(() => expect(getCookie('vite-ui-theme')).toBe('dark'))
    await vi.waitFor(() => expect(getCookie('layout_type')).toBe('header-nav'))
    await vi.waitFor(() =>
      expect(getCookie('layout_content_compact')).toBe('compact')
    )

    await userEvent.click(
      screen.getByRole('button', {
        name: /reset all settings to default values/i,
      })
    )

    await vi.waitFor(() => expect(getCookie('sidebar_state')).toBe('true'))
    await vi.waitFor(() => expect(getCookie('vite-ui-theme')).toBeUndefined())
    await vi.waitFor(() => expect(getCookie('layout_type')).toBe('sidebar-nav'))
    await vi.waitFor(() =>
      expect(getCookie('layout_content_compact')).toBe('wide')
    )
  })
})
describe('ConfigDrawer preference rows', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
    localStorage.removeItem('i18nextLng')
    clearCookies()
    localStorage.removeItem('watermark-storage')
    useWatermarkStore.setState({ enabled: false, content: '' })
  })

  it('toggles a switch when the whole row is clicked', async () => {
    const screen = await renderConfigDrawer()
    await openDrawer(screen)
    await openTab(screen, 'Layout')

    const row = screen
      .getByRole('switch', { name: /^show sidebar$/i })
      .element()
      .closest('[data-slot="preference-row"]')

    expect(row).not.toBeNull()

    await userEvent.click(row as HTMLElement)
    await vi.waitFor(() =>
      expect(getCookie('layout_sidebar_enabled')).toBe('false')
    )
  })

  it('renders switch rows with the shared row chrome and tooltip icon', async () => {
    const screen = await renderConfigDrawer()
    await openDrawer(screen)
    await openTab(screen, 'Layout')

    const row = screen
      .getByRole('switch', { name: /^expand on hover$/i })
      .element()
      .closest('[data-slot="preference-row"]')

    expect(row).not.toBeNull()
    expect(row?.className).toContain('my-1')
    expect(row?.className).toContain('rounded-md')
    expect(row?.className).toContain('px-2')
    expect(row?.className).toContain('py-2.5')
    expect(row?.className).toContain('hover:bg-accent')
    expect(row?.querySelector('[data-slot="preference-tip"]')).not.toBeNull()
  })

  it('marks disabled rows as non interactive', async () => {
    const screen = await renderConfigDrawer()
    await openDrawer(screen)
    await openTab(screen, 'Appearance')

    const row = screen
      .getByRole('switch', { name: /^semi dark submenu$/i })
      .element()
      .closest('[data-slot="preference-row"]')

    expect(row).not.toBeNull()
    expect(row).toHaveAttribute('data-disabled', 'true')
    expect(row?.className).toContain('pointer-events-none')
    expect(row?.className).toContain('opacity-50')
  })

  it('pins number and select controls to a 165px column', async () => {
    const screen = await renderConfigDrawer()
    await openDrawer(screen)
    await openTab(screen, 'Layout')

    const widthRow = screen
      .getByRole('spinbutton', { name: /^sidebar width$/i })
      .element()
      .closest('[data-slot="preference-row"]')
    expect(widthRow).not.toBeNull()
    expect(widthRow?.querySelector('.w-\\[165px\\]')).not.toBeNull()

    await openTab(screen, 'General')
    const timezoneRow = screen
      .getByRole('combobox', { name: /select timezone/i })
      .element()
      .closest('[data-slot="preference-row"]')
    expect(timezoneRow).not.toBeNull()
    expect(timezoneRow?.querySelector('.w-\\[165px\\]')).not.toBeNull()
  })

  it('only shows the watermark content row once the watermark is enabled', async () => {
    const screen = await renderConfigDrawer()
    await openDrawer(screen)
    await openTab(screen, 'General')

    const contentInput = () =>
      document.querySelector('input[aria-label="Watermark content"]')

    expect(contentInput()).toBeNull()

    await userEvent.click(
      screen.getByRole('switch', { name: /^enable watermark$/i })
    )

    await vi.waitFor(() => expect(contentInput()).not.toBeNull())
    expect(useWatermarkStore.getState().enabled).toBe(true)
  })

  it('exposes a CircleX clear button on input rows', async () => {
    const screen = await renderConfigDrawer()
    await openDrawer(screen)
    await openTab(screen, 'General')

    await userEvent.click(
      screen.getByRole('switch', { name: /^enable watermark$/i })
    )
    const contentInput = () =>
      document.querySelector<HTMLInputElement>(
        'input[aria-label="Watermark content"]'
      )
    await vi.waitFor(() => expect(contentInput()).not.toBeNull())

    expect(
      document.querySelector('[data-slot="preference-input-clear"]')
    ).toBeNull()

    useWatermarkStore.getState().setContent('Confidential')
    const clearButton = await vi.waitFor(() => {
      const button = document.querySelector<HTMLElement>(
        '[data-slot="preference-input-clear"]'
      )
      expect(button).not.toBeNull()
      return button as HTMLElement
    })

    await userEvent.click(clearButton)
    await vi.waitFor(() =>
      expect(useWatermarkStore.getState().content).toBe('')
    )
  })
})

describe('ConfigDrawer widget preference', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
    localStorage.removeItem('i18nextLng')
    clearCookies()
    localStorage.removeItem('widget-preference-storage')
    useWidgetPreferenceStore.setState({
      order: [...DEFAULT_WIDGET_PREFERENCES.order],
      position: { ...DEFAULT_WIDGET_PREFERENCES.position },
      visibility: { ...DEFAULT_WIDGET_PREFERENCES.visibility },
    })
  })

  function widgetRows(slot: 'widget-draggable-list' | 'widget-hidden-list') {
    return Array.from(
      document.querySelectorAll<HTMLElement>(
        `[data-slot="${slot}"] > [data-key]`
      )
    )
  }

  it('renders each widget as a draggable row with a position select', async () => {
    const screen = await renderConfigDrawer()
    await openDrawer(screen)
    await openTab(screen, 'Layout')

    const rows = widgetRows('widget-draggable-list')

    expect(rows).toHaveLength(DEFAULT_WIDGET_PREFERENCES.order.length)
    expect(rows.map((row) => row.dataset.key)).toEqual(
      DEFAULT_WIDGET_PREFERENCES.order
    )
    expect(rows[0]?.className).toContain('bg-accent')
    expect(
      rows[0]?.querySelector('[data-slot="widget-drag-handle"]')
    ).not.toBeNull()

    expect(rows[0]).toHaveAttribute('draggable', 'false')

    await expect
      .element(screen.getByRole('combobox', { name: /^search$/i }))
      .toBeInTheDocument()
    expect(
      document.querySelector('[data-slot="widget-hidden-list"]')
    ).toBeNull()
  })

  it('moves a widget into the hidden group and appends it to the order', async () => {
    const screen = await renderConfigDrawer()
    await openDrawer(screen)
    await openTab(screen, 'Layout')

    await userEvent.click(screen.getByRole('combobox', { name: /^refresh$/i }))
    await userEvent.click(screen.getByRole('option', { name: /^not shown$/i }))

    await vi.waitFor(() => {
      const state = useWidgetPreferenceStore.getState()
      expect(state.position.refresh).toBe('none')
      expect(state.order[state.order.length - 1]).toBe('refresh')
    })

    const hiddenRows = widgetRows('widget-hidden-list')

    expect(hiddenRows.map((row) => row.dataset.key)).toEqual(['refresh'])
    expect(
      document.querySelector('[data-slot="widget-hidden-list"]')?.textContent
    ).toContain('Hidden')
    expect(hiddenRows[0]?.querySelector('.line-through')).not.toBeNull()
    expect(
      widgetRows('widget-draggable-list').map((row) => row.dataset.key)
    ).not.toContain('refresh')
  })

  it('restores a hidden widget to the visible group', async () => {
    const screen = await renderConfigDrawer()
    await openDrawer(screen)
    await openTab(screen, 'Layout')

    useWidgetPreferenceStore.getState().setPosition('refresh', 'none')
    await vi.waitFor(() =>
      expect(widgetRows('widget-hidden-list')).toHaveLength(1)
    )

    await userEvent.click(screen.getByRole('combobox', { name: /^refresh$/i }))
    await userEvent.click(screen.getByRole('option', { name: /^header$/i }))

    await vi.waitFor(() => {
      const state = useWidgetPreferenceStore.getState()
      expect(state.position.refresh).toBe('header')
      expect(state.order).toContain('refresh')
    })
    expect(widgetRows('widget-hidden-list')).toHaveLength(0)
    expect(
      widgetRows('widget-draggable-list').map((row) => row.dataset.key)
    ).toContain('refresh')
  })
})

describe('ConfigDrawer vben block parity', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
    localStorage.removeItem('i18nextLng')
    clearCookies()
    localStorage.removeItem('watermark-storage')
  })

  it('renders the layout preset icons with vben artwork fills', async () => {
    const screen = await renderConfigDrawer()
    await openDrawer(screen)
    await openTab(screen, 'Layout')

    const art = document.querySelector('[data-name="icon-layout-header-nav"]')
    expect(art).not.toBeNull()
    const fills = Array.from(art?.querySelectorAll('[fill]') ?? []).map((el) =>
      el.getAttribute('fill')
    )
    expect(fills).toContain('#e5e5e5')
    expect(fills).toContain('var(--primary)')
  })

  it('renders builtin theme colors as vben outline-box cards', async () => {
    const screen = await renderConfigDrawer()
    await openDrawer(screen)
    await openTab(screen, 'Appearance')

    const first = document.querySelector(
      'button[aria-pressed="false"] > .size-5'
    ) as HTMLElement | null
    expect(first).not.toBeNull()
    await userEvent.click(first!.closest('button') as HTMLElement)
    const swatch = document.querySelector(
      'button[aria-pressed="true"] > .size-5'
    ) as HTMLElement | null
    expect(swatch).not.toBeNull()
    expect(swatch?.className).toContain('mx-9')
    expect(swatch?.className).toContain('rounded-md')

    const caption = swatch
      ?.closest('.flex.cursor-pointer.flex-col')
      ?.querySelector('.my-2.text-xs')
    expect(caption).not.toBeNull()

    expect(document.querySelector('input[type="color"]')).not.toBeNull()
  })

  it('renders animation presets as vben outline-box strips without captions', async () => {
    const screen = await renderConfigDrawer()
    await openDrawer(screen)
    await openTab(screen, 'General')

    const strip = await vi.waitFor(() => {
      const el = document.querySelector('.mt-3.mb-2.flex.justify-between')
      expect(el).not.toBeNull()
      return el as HTMLElement
    })

    const cards = strip.querySelectorAll('button')
    expect(cards).toHaveLength(4)
    expect(cards[0].className).toContain('p-2')
    const preview = cards[0].querySelector('.bg-primary')
    expect(preview?.className).toContain('h-10')
    expect(preview?.className).toContain('w-12')
    expect(cards[0].textContent).toBe('')
  })

  it('no longer renders a direction section (vben has no RTL preference)', async () => {
    const screen = await renderConfigDrawer()
    await openDrawer(screen)
    await openTab(screen, 'General')

    const radioNames = Array.from(
      document.querySelectorAll('[role="radio"]')
    ).map((el) => el.getAttribute('aria-label') ?? el.textContent ?? '')
    expect(radioNames.some((n) => /right to left/i.test(n))).toBe(false)
    expect(document.querySelector('[data-name="icon-dir-ltr"]')).toBeNull()
  })

  it('renders the preferences entry, refresh token and z-index sections', async () => {
    const screen = await renderConfigDrawer()
    await openDrawer(screen)
    await openTab(screen, 'General')

    await expect
      .element(screen.getByText(/^Preferences Entry$/i))
      .toBeInTheDocument()
    await expect
      .element(screen.getByText(/^Refresh Token$/i))
      .toBeInTheDocument()
    await expect
      .element(screen.getByText(/^Interface z-index$/i))
      .toBeInTheDocument()
  })

  it('turns the preferences entry off and clamps the base z-index', async () => {
    const screen = await renderConfigDrawer()
    await openDrawer(screen)
    await openTab(screen, 'General')

    const toggle = screen.getByRole('switch', {
      name: /show the preferences entry/i,
    })
    await userEvent.click(toggle)
    expect(useAppPreferenceStore.getState().enablePreferences).toBe(false)

    const zIndexInput = screen.getByRole('spinbutton', {
      name: /base z-index/i,
    })
    await userEvent.fill(zIndexInput, '250')
    expect(useAppPreferenceStore.getState().zIndex).toBe(250)
  })

  it('renders the generated 50-950 palette for the active primary color', async () => {
    const screen = await renderConfigDrawer()
    await openDrawer(screen)

    const violet = screen.getByRole('button', {
      name: /select violet color/i,
    })
    await userEvent.click(violet)

    const palette = await vi.waitFor(() => {
      const el = document.querySelector('[data-slot="primary-color-palette"]')
      expect(el).not.toBeNull()
      return el as HTMLElement
    })

    expect(palette.children).toHaveLength(11)
    const styles = getComputedStyle(document.documentElement)
    expect(styles.getPropertyValue('--primary-50')).toMatch(/^hsl\(/)
    expect(styles.getPropertyValue('--primary-950')).toMatch(/^hsl\(/)
    expect(styles.getPropertyValue('--primary')).toBe(
      styles.getPropertyValue('--primary-500')
    )
  })
})

describe('ConfigDrawer antd extension preferences', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
    localStorage.removeItem('i18nextLng')
    localStorage.removeItem('preferences-extension-storage')
    usePreferencesExtensionStore.setState({ ...DEFAULT_PREFERENCES_EXTENSION })
  })

  it('renders the Antd Extension tab with the vben web-antd fields', async () => {
    const screen = await renderConfigDrawer()
    await openDrawer(screen)

    await expect
      .element(screen.getByRole('tab', { name: /^antd extension$/i }))
      .toBeInTheDocument()

    await openTab(screen, 'Antd Extension')

    await expect
      .element(screen.getByText(/^Business Preferences$/i))
      .toBeInTheDocument()
    await expect
      .element(
        screen.getByRole('switch', { name: /enable form fullscreen mode/i })
      )
      .toBeInTheDocument()
    await expect
      .element(screen.getByRole('combobox', { name: /tenant mode/i }))
      .toBeInTheDocument()
    await expect
      .element(screen.getByRole('spinbutton', { name: /default page size/i }))
      .toBeInTheDocument()
    await expect
      .element(screen.getByRole('textbox', { name: /default report title/i }))
      .toBeInTheDocument()
  })

  it('updates the extension fields and resets them via the section control', async () => {
    const screen = await renderConfigDrawer()
    await openDrawer(screen)
    await openTab(screen, 'Antd Extension')

    await userEvent.click(
      screen.getByRole('switch', { name: /enable form fullscreen mode/i })
    )
    expect(usePreferencesExtensionStore.getState().enableFormFullscreen).toBe(
      false
    )

    await userEvent.click(
      screen.getByRole('combobox', { name: /tenant mode/i })
    )
    await userEvent.click(screen.getByRole('option', { name: /multi tenant/i }))
    expect(usePreferencesExtensionStore.getState().tenantMode).toBe('multi')

    await userEvent.fill(
      screen.getByRole('spinbutton', { name: /default page size/i }),
      '40'
    )
    expect(usePreferencesExtensionStore.getState().defaultTableSize).toBe(40)

    await userEvent.fill(
      screen.getByRole('textbox', { name: /default report title/i }),
      'Monthly Report'
    )
    expect(usePreferencesExtensionStore.getState().reportTitle).toBe(
      'Monthly Report'
    )

    await userEvent.click(
      screen.getByRole('button', {
        name: /reset the business preferences to default/i,
      })
    )
    await vi.waitFor(() => {
      const state = usePreferencesExtensionStore.getState()
      expect(state.enableFormFullscreen).toBe(true)
      expect(state.tenantMode).toBe('single')
      expect(state.defaultTableSize).toBe(20)
      expect(state.reportTitle).toBe('')
    })
  })

  it('includes the extension preferences in the reset-all flow', async () => {
    const screen = await renderConfigDrawer()
    await openDrawer(screen)
    await openTab(screen, 'Antd Extension')

    await userEvent.click(
      screen.getByRole('combobox', { name: /tenant mode/i })
    )
    await userEvent.click(screen.getByRole('option', { name: /multi tenant/i }))

    await userEvent.click(
      screen.getByRole('button', {
        name: /reset all settings to default values/i,
      })
    )

    await vi.waitFor(() =>
      expect(usePreferencesExtensionStore.getState().tenantMode).toBe('single')
    )
  })
})
