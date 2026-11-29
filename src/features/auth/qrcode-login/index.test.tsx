import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { ThemeProvider } from '@/context/theme-provider'
import { QrcodeLogin } from '.'

const navigate = vi.fn()

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    useNavigate: () => navigate,
  }
})

async function renderQrcodeLogin() {
  return await render(
    <ThemeProvider>
      <QrcodeLogin />
    </ThemeProvider>
  )
}

describe('QrcodeLogin', () => {
  it('renders the QR code image once it is generated', async () => {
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

    const screen = await renderQrcodeLogin()
    const backButton = screen.getByRole('button', { name: /^Back$/i })

    await userEvent.click(backButton)

    expect(navigate).toHaveBeenCalledWith({ to: '/sign-in' })
  })
})
