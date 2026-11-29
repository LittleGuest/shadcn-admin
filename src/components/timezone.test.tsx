import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { useTimezoneStore } from '@/stores/timezone-store'
import { Timezone } from './timezone'

beforeEach(() => {
  useTimezoneStore.setState({ timezone: 'Asia/Shanghai' })
})

afterEach(() => {
  useTimezoneStore.setState({ timezone: 'Asia/Shanghai' })
})

describe('Timezone', () => {
  it('opens a dialog listing the supported timezones', async () => {
    const screen = await render(<Timezone />)

    await userEvent.click(
      screen.getByRole('button', { name: /^set timezone$/i })
    )

    await expect.element(screen.getByRole('dialog')).toBeInTheDocument()
    await expect
      .element(screen.getByText('America/New_York(GMT-5)'))
      .toBeInTheDocument()
    await expect
      .element(screen.getByText('Asia/Tokyo(GMT+9)'))
      .toBeInTheDocument()
  })

  it('persists the selected timezone on confirm', async () => {
    const screen = await render(<Timezone />)

    await userEvent.click(
      screen.getByRole('button', { name: /^set timezone$/i })
    )
    await userEvent.click(screen.getByText('Asia/Tokyo(GMT+9)'))
    await userEvent.click(screen.getByRole('button', { name: /^confirm$/i }))

    await expect
      .poll(() => useTimezoneStore.getState().timezone)
      .toBe('Asia/Tokyo')
  })
})
