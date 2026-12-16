import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/lib/query-client'
import { ThemeProvider } from '@/context/theme-provider'
import { QrcodeLogin } from '.'

const navigate = vi.fn()
const createQrMock = vi.hoisted(() => vi.fn())

vi.mock('@/lib/api/auth', () => ({
  authApi: {
    createQrCode: createQrMock,
    pollQrCode: vi.fn(() =>
      Promise.resolve({ status: 'pending', expiresAt: Date.now() + 60000 })
    ),
    confirmQrCode: vi.fn(),
  },
}))

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    useNavigate: () => navigate,
  }
})

async function renderQrcodeLogin() {
  return await render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <QrcodeLogin />
      </ThemeProvider>
    </QueryClientProvider>
  )
}

describe('QrcodeLogin', () => {
  beforeEach(() => {
    queryClient.clear()
  })

  it('renders the QR code image once it is generated', async () => {
    createQrMock.mockResolvedValue({
      id: 'ticket-1',
      url: 'http://127.0.0.1:5173/qrcode-login?ticket=ticket-1',
      expiresAt: Date.now() + 60000,
    })
    const screen = await renderQrcodeLogin()

    await vi.waitFor(() => {
      const image =
        screen.container.querySelector<HTMLImageElement>('img[alt="qrcode"]')

      expect(image).not.toBeNull()
      expect(image?.src).toMatch(/^data:image\/png/)
    })
  })

  it('navigates back to the sign in page', async () => {
    vi.clearAllMocks()
    createQrMock.mockResolvedValue({
      id: 'ticket-1',
      url: 'http://127.0.0.1:5173/qrcode-login?ticket=ticket-1',
      expiresAt: Date.now() + 60000,
    })

    const screen = await renderQrcodeLogin()
    const backButton = screen.getByRole('button', { name: /^Back$/i })

    await userEvent.click(backButton)

    expect(navigate).toHaveBeenCalledWith({ to: '/sign-in' })
  })
})
