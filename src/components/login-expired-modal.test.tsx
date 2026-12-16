import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { useAppPreferenceStore } from '@/stores/app-preference-store'
import { useAuthStore } from '@/stores/auth-store'
import { LoginExpiredModal } from './login-expired-modal'

const loginMock = vi.hoisted(() => vi.fn())

vi.mock('@/lib/api/auth', () => ({
  authApi: { login: loginMock },
}))

const expiredUser = {
  accountNo: 'ACC001',
  email: 'admin@example.com',
  role: ['admin'],
  exp: Date.now() - 1000,
}

function expireSession() {
  const auth = useAuthStore.getState().auth
  useAuthStore.setState({
    auth: {
      ...auth,
      user: { ...expiredUser },
      accessToken: 'expired-token',
      sessionExpired: true,
    },
  })
}

describe('LoginExpiredModal', () => {
  beforeEach(() => {
    useAppPreferenceStore.setState({ loginExpiredMode: 'modal' })
    expireSession()
    loginMock.mockResolvedValue({
      token: 'session-token',
      user: {
        ...expiredUser,
        id: 'u-admin',
        username: 'admin',
        realName: 'Ann Admin',
        firstName: 'Ann',
        lastName: 'Admin',
        phoneNumber: '',
        status: 'active',
        exp: Date.now() + 3600000,
      },
    })
  })

  afterEach(() => {
    useAuthStore.getState().auth.reset()
    useAppPreferenceStore.setState({ loginExpiredMode: 'page' })
  })

  it('asks the expired account to log in again', async () => {
    const screen = await render(<LoginExpiredModal />)

    await expect
      .element(screen.getByRole('heading', { name: /please log in again/i }))
      .toBeInTheDocument()
    await expect
      .element(screen.getByText(/your login session has expired/i))
      .toBeInTheDocument()

    const email = screen.getByLabelText(/^email$/i)
    await expect.element(email).toHaveValue('admin@example.com')
    await expect.element(email).toBeDisabled()
  })

  it('renews the session with the password and keeps the page', async () => {
    const screen = await render(<LoginExpiredModal />)

    await userEvent.fill(screen.getByLabelText(/^password$/i), '1234567')
    await userEvent.click(screen.getByRole('button', { name: /^log in$/i }))

    await vi.waitFor(
      () => {
        expect(useAuthStore.getState().auth.sessionExpired).toBe(false)
      },
      { timeout: 5000 }
    )

    const auth = useAuthStore.getState().auth
    expect(auth.accessToken).toBe('session-token')
    expect(auth.user?.exp).toBeGreaterThan(Date.now())
    expect(auth.user?.role).toEqual(['admin'])
  })

  it('signs out and hands control back to the caller', async () => {
    const onBackToLogin = vi.fn()
    const screen = await render(
      <LoginExpiredModal onBackToLogin={onBackToLogin} />
    )

    await userEvent.click(screen.getByRole('button', { name: /^sign out$/i }))

    expect(onBackToLogin).toHaveBeenCalledOnce()
    expect(useAuthStore.getState().auth.user).toBeNull()
    expect(useAuthStore.getState().auth.accessToken).toBe('')
  })

  it('stays hidden in page mode', async () => {
    useAppPreferenceStore.setState({ loginExpiredMode: 'page' })
    await render(<LoginExpiredModal />)

    expect(document.querySelector('[role="dialog"]')).toBeNull()
  })
})
