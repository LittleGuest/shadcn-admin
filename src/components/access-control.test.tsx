import { afterEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { useAppPreferenceStore } from '@/stores/app-preference-store'
import { useAuthStore } from '@/stores/auth-store'
import { AccessControl } from './access-control'

function signIn(role: string[]) {
  const auth = useAuthStore.getState().auth
  useAuthStore.setState({
    auth: {
      ...auth,
      user: {
        accountNo: 'ACC001',
        email: `${role[0]}@example.com`,
        role,
        exp: Date.now() + 3600_000,
      },
    },
  })
}

afterEach(() => {
  useAuthStore.getState().auth.reset()
  useAppPreferenceStore.setState({ accessMode: 'frontend' })
})

describe('AccessControl', () => {
  it('always renders the children when no codes are given', async () => {
    const screen = await render(
      <AccessControl>
        <span>public content</span>
      </AccessControl>
    )

    await expect.element(screen.getByText('public content')).toBeInTheDocument()
  })

  it('checks roles by default', async () => {
    signIn(['admin'])

    const screen = await render(
      <>
        <AccessControl codes={['admin', 'super']}>
          <span>admin block</span>
        </AccessControl>
        <AccessControl codes={['super']} fallback={<span>super only</span>}>
          <span>super block</span>
        </AccessControl>
      </>
    )

    await expect.element(screen.getByText('admin block')).toBeInTheDocument()
    await expect.element(screen.getByText('super only')).toBeInTheDocument()
    expect(screen.getByText('super block').elements()).toHaveLength(0)
  })

  it('checks permission codes when type is code', async () => {
    signIn(['admin'])

    const screen = await render(
      <>
        <AccessControl type='code' codes={['AC_100010']}>
          <button type='button'>invite</button>
        </AccessControl>
        <AccessControl
          type='code'
          codes={['AC_100100']}
          fallback={<span>no export</span>}
        >
          <button type='button'>export</button>
        </AccessControl>
      </>
    )

    await expect
      .element(screen.getByRole('button', { name: 'invite' }))
      .toBeInTheDocument()
    await expect.element(screen.getByText('no export')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'export' }).elements()
    ).toHaveLength(0)
  })
})
