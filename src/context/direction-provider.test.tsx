import { act } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import i18n from '@/locales/i18n'
import { DirectionProvider, useDirection } from './direction-provider'

function DirectionProbe() {
  const { dir } = useDirection()
  return <span data-testid='direction'>{dir}</span>
}

afterEach(async () => {
  await i18n.changeLanguage('en')
  document.documentElement.lang = 'en'
  document.documentElement.dir = 'ltr'
})

describe('DirectionProvider', () => {
  it('follows the active locale direction', async () => {
    const screen = await render(
      <DirectionProvider>
        <DirectionProbe />
      </DirectionProvider>
    )

    await expect.element(screen.getByTestId('direction')).toHaveTextContent('ltr')

    await act(async () => {
      await i18n.changeLanguage('ar')
    })

    await expect.element(screen.getByTestId('direction')).toHaveTextContent('rtl')
    expect(document.documentElement.dir).toBe('rtl')

    await act(async () => {
      await i18n.changeLanguage('zh')
    })

    await expect.element(screen.getByTestId('direction')).toHaveTextContent('ltr')
    expect(document.documentElement.dir).toBe('ltr')
  })
})