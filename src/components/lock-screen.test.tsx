import { afterEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { useLockScreenStore } from '@/stores/lock-screen-store'
import { LockScreen, LockScreenButton } from './lock-screen'

afterEach(() => {
  useLockScreenStore.setState({ locked: false, password: '' })
})

async function lockScreen() {
  const screen = await render(
    <>
      <LockScreenButton />
      <LockScreen />
    </>
  )

  await userEvent.click(screen.getByRole('button', { name: /^lock screen$/i }))
  await userEvent.fill(
    screen.getByPlaceholder(/^please enter password$/i),
    '123456'
  )
  await userEvent.keyboard('{Enter}')

  return screen
}

describe('LockScreen', () => {
  it('locks the screen and unlocks with the correct password', async () => {
    const screen = await lockScreen()

    await expect
      .element(screen.getByText(/^click to unlock$/i))
      .toBeInTheDocument()

    await userEvent.click(screen.getByText(/^click to unlock$/i))
    await userEvent.fill(
      screen.getByPlaceholder(/^please enter password$/i),
      'wrong'
    )
    await userEvent.click(
      screen.getByRole('button', { name: /^enter the system$/i })
    )
    await expect
      .element(screen.getByText(/^password error, please re-enter$/i))
      .toBeInTheDocument()

    await userEvent.fill(
      screen.getByPlaceholder(/^please enter password$/i),
      '123456'
    )
    await userEvent.click(
      screen.getByRole('button', { name: /^enter the system$/i })
    )

    await expect.poll(() => useLockScreenStore.getState().locked).toBe(false)
  })
})
