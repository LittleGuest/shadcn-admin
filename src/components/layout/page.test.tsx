import { beforeEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { clearCookies } from '@/test-utils/cookies'
import { setCookie } from '@/lib/cookies'
import { CONTENT_COMPACT_WIDTH, LayoutProvider } from '@/context/layout-provider'
import { Page } from './page'

function query(container: HTMLElement, selector: string) {
  return container.querySelector<HTMLElement>(selector)
}

describe('Page', () => {
  beforeEach(() => {
    clearCookies()
  })

  it('renders the vben page header with title, description and extra', async () => {
    const screen = await render(
      <Page
        title='Users'
        description='Manage users'
        extra={<button type='button'>Add</button>}
      >
        <div>content</div>
      </Page>
    )

    const header = query(
      screen.container,
      '[data-layout-region="page-header"]'
    )
    expect(header).not.toBeNull()
    expect(header?.className).toContain('border-b')
    expect(header?.className).toContain('bg-card')
    expect(header?.className).toContain('px-6')
    expect(header?.className).toContain('py-4')
    // Actions are bottom-aligned next to the title block.
    expect(header?.className).toContain('items-end')

    const titleBlock = header?.firstElementChild as HTMLElement
    const title = titleBlock.firstElementChild as HTMLElement
    expect(title.textContent).toBe('Users')
    expect(title.className).toContain('text-lg')
    expect(title.className).toContain('font-semibold')
    expect(title.className).toContain('mb-2')

    const description = titleBlock.lastElementChild as HTMLElement
    expect(description.textContent).toBe('Manage users')
    expect(description.className).toContain('text-muted-foreground')

    await expect
      .element(screen.getByRole('button', { name: /add/i }))
      .toBeInTheDocument()
  })

  it('pads the content region and skips the header when no header content is given', async () => {
    const screen = await render(
      <Page>
        <div>content</div>
      </Page>
    )

    expect(
      query(screen.container, '[data-layout-region="page-header"]')
    ).toBeNull()

    const content = query(
      screen.container,
      '[data-layout-region="page-content"]'
    )
    expect(content?.className).toContain('flex-1')
    expect(content?.className).toContain('p-4')
  })

  it('renders a card-coloured footer', async () => {
    const screen = await render(
      <Page title='Users' footer={<span>footer</span>}>
        <div>content</div>
      </Page>
    )

    const footer = query(
      screen.container,
      '[data-layout-region="page-footer"]'
    )
    expect(footer?.className).toContain('bg-card')
    expect(footer?.textContent).toBe('footer')
  })

  it('scrolls inside the content region in fixed mode', async () => {
    const screen = await render(
      <Page title='Apps' fixed>
        <div>content</div>
      </Page>
    )

    const root = screen.container.firstElementChild as HTMLElement
    expect(root.dataset.layout).toBe('fixed')
    // `data-layout=fixed` is what gives the sidebar inset the viewport height.
    expect(root.className).toContain('h-full')

    const content = query(
      screen.container,
      '[data-layout-region="page-content"]'
    )
    expect(content?.className).toContain('min-h-0')
    expect(content?.className).toContain('overflow-y-auto')
  })

  it('respects the compact content width preference unless fluid', async () => {
    setCookie('layout_content_compact', 'compact')

    const screen = await render(
      <LayoutProvider>
        <Page title='Users'>
          <div>content</div>
        </Page>
        <Page title='Chats' fluid>
          <div>content</div>
        </Page>
      </LayoutProvider>
    )

    const [compactPage, fluidPage] = Array.from(
      screen.container.querySelectorAll<HTMLElement>(':scope > div')
    )
    expect(compactPage.style.maxWidth).toBe(`${CONTENT_COMPACT_WIDTH}px`)
    expect(compactPage.style.marginInline).toBe('auto')
    expect(fluidPage.style.maxWidth).toBe('')
  })
})
