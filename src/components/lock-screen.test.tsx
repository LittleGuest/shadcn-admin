import { afterEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { useLockScreenStore } from '@/stores/lock-screen-store'
import { LockScreen, LockScreenButton } from './lock-screen'

afterEach(() => {
  useLockScreenStore.setState({ locked: false, password: '' })
})

async function openLockDialog() {
  const screen = await render(<LockScreenButton />)
  await userEvent.click(screen.getByRole('button', { name: /^lock screen$/i }))
  return screen
}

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

describe('LockScreenDialog', () => {
  it('shows the placeholder as the error when submitted empty', async () => {
    const screen = await openLockDialog()

    await userEvent.click(screen.getByRole('button', { name: /^lock$/i }))

    // vben's `min(1)` rule surfaces the field placeholder as the error copy.
    await expect
      .element(screen.getByText(/^please enter password$/i))
      .toBeInTheDocument()
    expect(useLockScreenStore.getState().locked).toBe(false)
  })
})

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

  it('requires a password and keeps the value after a wrong attempt', async () => {
    const screen = await lockScreen()

    await userEvent.click(screen.getByText(/^click to unlock$/i))
    await userEvent.click(
      screen.getByRole('button', { name: /^enter the system$/i })
    )
    await expect
      .element(screen.getByText(/^please enter password$/i))
      .toBeInTheDocument()
    expect(useLockScreenStore.getState().locked).toBe(true)

    const input = screen.getByPlaceholder(/^please enter password$/i)
    await userEvent.fill(input, 'wrong')
    await userEvent.click(
      screen.getByRole('button', { name: /^enter the system$/i })
    )

    // vben keeps the typed value and only flags the field as invalid.
    await expect
      .element(screen.getByText(/^password error, please re-enter$/i))
      .toBeInTheDocument()
    expect((input.element() as HTMLInputElement).value).toBe('wrong')
    expect(useLockScreenStore.getState().locked).toBe(true)
  })
})
