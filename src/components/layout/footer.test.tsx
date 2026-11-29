import { afterEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { DEFAULT_COPYRIGHT, useCopyrightStore } from '@/stores/copyright-store'
import { removeCookie, setCookie } from '@/lib/cookies'
import { LayoutProvider } from '@/context/layout-provider'
import { Footer } from './footer'

const FOOTER_COOKIES = ['layout_footer_enabled', 'layout_footer_fixed'] as const

function resetFooter() {
  FOOTER_COOKIES.forEach(removeCookie)
  localStorage.removeItem('copyright-storage')
  useCopyrightStore.setState({ ...DEFAULT_COPYRIGHT })
}

afterEach(resetFooter)

async function renderFooter() {
  return await render(
    <LayoutProvider>
      <Footer />
    </LayoutProvider>
  )
}

describe('Footer', () => {
  it('renders nothing while the footer preference is disabled', async () => {
    const screen = await renderFooter()

    expect(
      screen.container.querySelector('[data-slot="layout-footer"]')
    ).toBeNull()
  })

  it('renders the copyright block once enabled', async () => {
    setCookie('layout_footer_enabled', 'true')

    const screen = await renderFooter()

    const footer = screen.container.querySelector<HTMLElement>(
      '[data-slot="layout-footer"]'
    )
    expect(footer).not.toBeNull()

    const copyright = footer?.querySelector('[data-testid="copyright"]')
    expect(copyright?.textContent).toContain('Copyright © 2024')

    const companyLink = copyright?.querySelector<HTMLAnchorElement>(
      'a[href="https://www.vben.pro"]'
    )
    expect(companyLink?.textContent).toBe('Vben')

    const icpLink = copyright?.querySelector<HTMLAnchorElement>(
      'a[href="https://beian.miit.gov.cn/"]'
    )
    expect(icpLink?.textContent).toBe('闽ICP备19024351号')
  })

  it('sticks to the bottom when the fixed preference is enabled', async () => {
    setCookie('layout_footer_enabled', 'true')
    setCookie('layout_footer_fixed', 'true')

    const screen = await renderFooter()

    const footer = screen.container.querySelector<HTMLElement>(
      '[data-slot="layout-footer"]'
    )
    expect(footer?.className).toContain('sticky')
  })

  it('keeps the footer but hides the copyright when copyright is disabled', async () => {
    setCookie('layout_footer_enabled', 'true')
    useCopyrightStore.setState({ enabled: false })

    const screen = await renderFooter()

    const footer = screen.container.querySelector('[data-slot="layout-footer"]')
    expect(footer).not.toBeNull()
    expect(
      screen.container.querySelector('[data-testid="copyright"]')
    ).toBeNull()
  })
})
