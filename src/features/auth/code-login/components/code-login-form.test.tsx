import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, type RenderResult } from 'vitest-browser-react'
import { type Locator, userEvent } from 'vitest/browser'
import { CodeLoginForm } from './code-login-form'

const navigate = vi.fn()
const setUserMock = vi.fn()
const setAccessTokenMock = vi.fn()
const sendCodeMock = vi.hoisted(() => vi.fn())
const codeLoginMock = vi.hoisted(() => vi.fn())

vi.mock('@/lib/api/auth', () => ({
  authApi: { sendSmsCode: sendCodeMock, codeLogin: codeLoginMock },
}))

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}))

vi.mock('@/stores/auth-store', () => ({
  useAuthStore: () => ({
    auth: {
      setUser: setUserMock,
      setAccessToken: setAccessTokenMock,
    },
  }),
}))

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    useNavigate: () => navigate,
  }
})

vi.mock('@/lib/utils', async (orig) => ({
  ...(await orig()),
  sleep: vi.fn(() => Promise.resolve()),
}))

describe('CodeLoginForm', () => {
  let screen: RenderResult
  let mobileInput: Locator
  let codeInput: Locator
  let submitButton: Locator
  let sendCodeButton: Locator

  beforeEach(async () => {
    vi.clearAllMocks()
    sendCodeMock.mockResolvedValue({
      target: '13800138000',
      expiresIn: 60,
    })
    codeLoginMock.mockResolvedValue({ token: 'session-token', user: { id: 'u-test', accountNo: 'ACC001', username: 'tester', email: 'a@b.com', role: ['user'], exp: Date.now() + 3600000, realName: 'Test User', firstName: 'Test', lastName: 'User', phoneNumber: '', status: 'active' } })

    screen = await render(<CodeLoginForm />)
    mobileInput = screen.getByRole('textbox', { name: /^Mobile$/i })
    codeInput = screen.getByLabelText(/^Verification code$/i)
    submitButton = screen.getByRole('button', { name: /^Sign in$/i })
    sendCodeButton = screen.getByRole('button', { name: /^Send code$/i })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows validation messages when submitting empty form', async () => {
    await userEvent.click(submitButton)

    await expect
      .element(screen.getByText('Please enter your mobile number.'))
      .toBeInTheDocument()
    await expect
      .element(screen.getByText('Please enter the 6-digit code.'))
      .toBeInTheDocument()
  })

  it('rejects a mobile number that is not 11 digits', async () => {
    await userEvent.fill(mobileInput, '123')

    await userEvent.click(sendCodeButton)

    await expect
      .element(screen.getByText('Please enter a valid 11-digit mobile number.'))
      .toBeInTheDocument()
  })

  it('starts the resend countdown after sending a code', async () => {
    vi.useFakeTimers()

    await userEvent.fill(mobileInput, '13800138000')
    await userEvent.click(sendCodeButton)

    await expect
      .element(screen.getByRole('button', { name: /^Resend in 60s$/i }))
      .toBeDisabled()

    await vi.advanceTimersByTimeAsync(1000)
    await expect
      .element(screen.getByRole('button', { name: /^Resend in 59s$/i }))
      .toBeDisabled()
  })

  it('authenticates and navigates to the default route on success', async () => {
    await userEvent.fill(mobileInput, '13800138000')
    await userEvent.fill(codeInput, '123456')

    await userEvent.click(submitButton)

    await vi.waitFor(() => expect(setUserMock).toHaveBeenCalledOnce())
    expect(setUserMock).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'a@b.com',
        accountNo: 'ACC001',
        role: ['user'],
        exp: expect.any(Number),
      })
    )
    expect(setAccessTokenMock).toHaveBeenCalledWith('session-token')

    await vi.waitFor(() =>
      expect(navigate).toHaveBeenCalledWith({ to: '/', replace: true })
    )
  })
})
