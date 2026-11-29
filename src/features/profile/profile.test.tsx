import { describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { BaseSetting } from './base-setting'
import { PasswordSetting } from './password-setting'
import { SecuritySetting } from './security-setting'

describe('Profile base setting', () => {
  it('toggles a role in the roles multi-select', async () => {
    const screen = await render(<BaseSetting />)

    await userEvent.click(screen.getByRole('button', { name: /^roles$/i }))

    const userOption = screen.getByRole('option', { name: /^user$/i })
    await expect.element(userOption).toHaveAttribute('aria-selected', 'false')

    await userEvent.click(userOption)

    await expect.element(userOption).toHaveAttribute('aria-selected', 'true')
  })

  it('pre-fills the current user name and username', async () => {
    const screen = await render(<BaseSetting />)

    await expect
      .element(screen.getByLabelText(/^name$/i))
      .toHaveValue('satnaing')
    await expect
      .element(screen.getByLabelText(/^username$/i))
      .toHaveValue('satnaing')
  })
})

describe('Profile security setting', () => {
  it('toggles a security switch', async () => {
    const screen = await render(<SecuritySetting />)

    const mfaSwitch = screen.getByRole('switch', { name: /^mfa device$/i })
    await expect.element(mfaSwitch).toHaveAttribute('aria-checked', 'false')

    await userEvent.click(mfaSwitch)

    await expect.element(mfaSwitch).toHaveAttribute('aria-checked', 'true')
  })
})

describe('Profile password setting', () => {
  it('shows an error when the confirmation password differs', async () => {
    const screen = await render(<PasswordSetting />)

    await userEvent.fill(screen.getByLabelText(/^old password$/i), 'old-pass')
    await userEvent.fill(screen.getByLabelText(/^new password$/i), 'new-pass')
    await userEvent.fill(
      screen.getByLabelText(/^confirm password$/i),
      'other-pass'
    )
    await userEvent.click(
      screen.getByRole('button', { name: /^update password$/i })
    )

    await expect
      .element(screen.getByText(/^the two passwords do not match\.$/i))
      .toBeInTheDocument()
  })

  it('requires every password field', async () => {
    const screen = await render(<PasswordSetting />)

    await userEvent.click(
      screen.getByRole('button', { name: /^update password$/i })
    )

    const errors = screen.getByText(/^please enter your password\.$/i).all()
    expect(errors).toHaveLength(3)
  })
})
