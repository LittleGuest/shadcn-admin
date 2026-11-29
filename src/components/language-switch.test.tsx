import i18n from '@/locales/i18n'
import { afterEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { LanguageSwitch } from './language-switch'

afterEach(async () => {
  await i18n.changeLanguage('en')
  document.documentElement.lang = 'en'
})

async function openLanguageMenu() {
  const screen = await render(<LanguageSwitch />)
  await userEvent.click(
    screen.getByRole('button', { name: /^toggle language$/i })
  )
  return screen
}

describe('LanguageSwitch', () => {
  it('lists the supported languages', async () => {
    const screen = await openLanguageMenu()

    await expect.element(screen.getByText('English')).toBeInTheDocument()
    await expect.element(screen.getByText('中文')).toBeInTheDocument()
  })

  it('switches the active language', async () => {
    const screen = await openLanguageMenu()

    await userEvent.click(screen.getByText('中文'))

    await expect.poll(() => i18n.resolvedLanguage).toBe('zh')
    await expect.poll(() => document.documentElement.lang).toBe('zh')
  })
})
