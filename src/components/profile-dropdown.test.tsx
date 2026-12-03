import i18n from '@/locales/i18n'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, type RenderResult } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { useShortcutKeysStore } from '@/stores/shortcut-keys-store'
import {
  DEFAULT_WIDGET_PREFERENCES,
  useWidgetPreferenceStore,
} from '@/stores/widget-preference-store'
import { DirectionProvider } from '@/context/direction-provider'
import { LayoutProvider } from '@/context/layout-provider'
import { SearchProvider } from '@/context/search-provider'
import { ThemeProvider } from '@/context/theme-provider'
import { SidebarProvider } from '@/components/ui/sidebar'
import { ProfileDropdown } from './profile-dropdown'

const mocks = vi.hoisted(() => ({
  invalidate: vi.fn(),
  navigate: vi.fn(),
}))

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    Link: (props: React.ComponentProps<'a'> & { to: string }) => (
      <a {...props} href={props.to} />
    ),
    useRouter: () => ({ invalidate: mocks.invalidate }),
    useNavigate: () => mocks.navigate,
    useLocation: () => ({ href: '/', pathname: '/', search: '' }),
  }
})

async function renderDropdown() {
  return await render(
    <DirectionProvider>
      <ThemeProvider>
        <LayoutProvider>
          <SidebarProvider>
            <SearchProvider>
              {/* Keep the trigger near the viewport top so the popup and its
                 items stay within the 1280x800 test viewport for clicks. */}
              <div className='flex h-10 items-start p-2'>
                <ProfileDropdown />
              </div>
            </SearchProvider>
          </SidebarProvider>
        </LayoutProvider>
      </ThemeProvider>
    </DirectionProvider>
  )
}

async function openMenu(screen: RenderResult) {
  await userEvent.click(screen.getByRole('button', { name: 'satnaing' }))
  await expect.element(screen.getByText('satnaingdev@gmail.com')).toBeVisible()
}

describe('ProfileDropdown (vben user-dropdown parity)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    void i18n.changeLanguage('en')
    useWidgetPreferenceStore.setState(DEFAULT_WIDGET_PREFERENCES)
    useShortcutKeysStore.setState({
      enabled: true,
      globalLockScreen: true,
      globalLogout: true,
    })
  })

  afterEach(() => {
    document.documentElement.classList.remove('dark')
    void i18n.changeLanguage('en')
  })

  it('renders the vben label with the Pro badge and the web-antd menus', async () => {
    const screen = await renderDropdown()
    await openMenu(screen)

    // Label chrome: p-3 label, size-12 avatar, green role badge, description.
    await expect
      .element(screen.getByText('Pro', { exact: true }))
      .toBeInTheDocument()
    const content = document.querySelector('[data-slot=dropdown-menu-content]')
    expect(content?.className).toContain('min-w-60')
    expect(content?.className).toContain('p-0')
    expect(content?.className).toContain('pb-1')

    // web-antd menus: Profile / Document / GitHub / Q&A, vben item chrome.
    for (const name of ['Profile', 'Document', /GitHub/, 'Q&A']) {
      const item = screen.getByRole('menuitem', { name }).elements()[0]!
      expect(item.className).toContain('leading-8')
      expect(item.className).toContain('mx-1')
    }

    // Default positions keep lock / logout / widgets out of the dropdown.
    await expect
      .element(screen.getByText('Lock screen'))
      .not.toBeInTheDocument()
    await expect
      .element(screen.getByText('Sign out'))
      .not.toBeInTheDocument()
    await expect
      .element(screen.getByText('Preferences'))
      .not.toBeInTheDocument()
    await expect
      .element(screen.getByText('Global Search'))
      .not.toBeInTheDocument()
  })

  it('renders the theme toggle as a staying-open menu item that flips dark mode', async () => {
    useWidgetPreferenceStore.setState((state) => ({
      position: { ...state.position, themeToggle: 'user-dropdown' },
    }))
    const screen = await renderDropdown()
    await openMenu(screen)

    const themeItem = screen.getByRole('menuitem', {
      name: 'Theme',
    }).elements()[0]!
    expect(themeItem.className).toContain('leading-8')

    await userEvent.click(themeItem)
    // vben keeps the dropdown open after toggling the theme.
    await expect.element(themeItem).toBeVisible()
    await vi.waitFor(() => {
      expect(document.documentElement.classList.contains('dark')).toBe(true)
    })
  })

  it('shows the lock / logout entries with shortcut hints once they move into the dropdown', async () => {
    useWidgetPreferenceStore.setState((state) => ({
      position: {
        ...state.position,
        lockScreenBtn: 'user-dropdown',
        logoutBtn: 'user-dropdown',
      },
    }))
    const screen = await renderDropdown()
    await openMenu(screen)

    await expect.element(screen.getByText('Lock screen')).toBeInTheDocument()
    await expect.element(screen.getByText('Sign out')).toBeInTheDocument()
    // vben shows `Alt` on Windows and `⌥` elsewhere.
    await expect
      .element(screen.getByText(/^(?:⌥|Alt) L$/))
      .toBeInTheDocument()
    await expect
      .element(screen.getByText(/^(?:⌥|Alt) Q$/))
      .toBeInTheDocument()

    // The lock entry opens the lock-screen dialog (vben's LockScreenModal).
    await userEvent.click(screen.getByText('Lock screen'))
    await vi.waitFor(() => {
      expect(
        document.querySelector('input[type=password]')
      ).not.toBeNull()
    })
  })

  it('renders quick widgets as vben menu items and the preferences entry opens the drawer', async () => {
    useWidgetPreferenceStore.setState((state) => ({
      position: {
        ...state.position,
        globalSearch: 'user-dropdown',
        refresh: 'user-dropdown',
        preferences: 'user-dropdown',
      },
    }))
    const screen = await renderDropdown()
    await openMenu(screen)

    // vben dropdown order after the menus: … Global Search, Refresh, Preferences.
    const names = [
      ...document
        .querySelector('[data-slot=dropdown-menu-content]')!
        .querySelectorAll('[role=menuitem]'),
    ].map((el) => el.textContent)
    expect(names).toContain('Global Search')
    expect(names.indexOf('Global Search')).toBeLessThan(
      names.indexOf('Refresh')
    )
    expect(names.indexOf('Refresh')).toBeLessThan(
      names.indexOf('Preferences')
    )

    const refreshItem = screen.getByRole('menuitem', {
      name: 'Refresh',
    }).elements()[0]!
    expect(refreshItem.className).toContain('leading-8')

    await userEvent.click(screen.getByText('Preferences'))
    // The controlled ConfigDrawer opens without its header trigger.
    await expect
      .element(screen.getByText('Theme Settings'))
      .toBeInTheDocument()
  })

  it('expands the inline language list and closes after picking a locale', async () => {
    useWidgetPreferenceStore.setState((state) => ({
      position: { ...state.position, languageToggle: 'user-dropdown' },
    }))
    const screen = await renderDropdown()
    await openMenu(screen)

    await userEvent.click(screen.getByText('Language Toggle'))
    await expect.element(screen.getByText('中文')).toBeVisible()

    await userEvent.click(screen.getByText('中文'))
    await vi.waitFor(() => {
      expect(i18n.language).toBe('zh')
    })
    // Selecting a locale closes the dropdown (vben's changeAppLocale flow).
    await expect
      .element(screen.getByText('satnaingdev@gmail.com'))
      .not.toBeInTheDocument()
  })
})
