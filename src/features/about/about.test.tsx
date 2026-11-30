import { describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { LayoutProvider } from '@/context/layout-provider'
import { About } from './index'
import { ABOUT_METADATA } from './metadata'

// The page title, the repository blurb and the sections are all rendered by the
// page shell (vben's `Page`), which needs the layout provider for the compact
// content width preference.
function renderAbout() {
  return render(
    <LayoutProvider>
      <About />
    </LayoutProvider>
  )
}

describe('About page', () => {
  it('renders the project metadata', async () => {
    const screen = await renderAbout()

    await expect
      .element(screen.getByRole('heading', { name: /^about$/i }))
      .toBeInTheDocument()
    await expect
      .element(screen.getByText(ABOUT_METADATA.version))
      .toBeInTheDocument()
    await expect
      .element(screen.getByText(/^basic information$/i))
      .toBeInTheDocument()
  })

  it('puts the project name and description in the page header', async () => {
    const screen = await renderAbout()

    const header = screen.container.querySelector<HTMLElement>(
      '[data-layout-region="page-header"]'
    )
    expect(header).not.toBeNull()
    expect(header?.textContent).toContain(ABOUT_METADATA.name)
    await expect
      .element(screen.getByRole('link', { name: ABOUT_METADATA.name }))
      .toHaveAttribute('href', ABOUT_METADATA.repositoryUrl)
  })

  it('lists the production and development dependencies', async () => {
    const screen = await renderAbout()

    await expect
      .element(screen.getByText(/^production dependencies$/i))
      .toBeInTheDocument()
    await expect
      .element(screen.getByText(/^development dependencies$/i))
      .toBeInTheDocument()
    await expect.element(screen.getByText(/^react$/)).toBeInTheDocument()
    await expect.element(screen.getByText(/^typescript$/)).toBeInTheDocument()
  })

  it('links to the repository and documentation', async () => {
    const screen = await renderAbout()

    const links = screen.getByRole('link', { name: /^view$/i }).all()
    expect(links.length).toBeGreaterThanOrEqual(2)
    await expect
      .element(links[0])
      .toHaveAttribute('href', ABOUT_METADATA.repositoryUrl)
    await expect
      .element(links[1])
      .toHaveAttribute('href', ABOUT_METADATA.documentationUrl)
  })

  // vben's `about.vue` renders a preview-site row ("预览地址") between the
  // documentation and GitHub rows, and lists the author with both a profile
  // link and a mailto link.
  it('lists the preview URL and the author profile and email links', async () => {
    const screen = await renderAbout()

    await expect
      .element(screen.getByText(/^preview$/i))
      .toBeInTheDocument()
    const links = screen.getByRole('link', { name: /^view$/i }).all()
    const hrefs = await Promise.all(
      links.map(async (link) => {
        await expect.element(link).toHaveAttribute('target', '_blank')
        return link.element().getAttribute('href')
      })
    )
    expect(hrefs).toContain(ABOUT_METADATA.previewUrl)

    const authorLinks = document.querySelectorAll(
      'dd a[href="mailto:satnaingdev@gmail.com"]'
    )
    expect(authorLinks.length).toBe(1)
    const profileLink = Array.from(
      document.querySelectorAll('dd a[target="_blank"]')
    ).find((link) => link.getAttribute('href') === ABOUT_METADATA.authorUrl)
    expect(profileLink).toBeDefined()
    expect(profileLink?.textContent).toBe(ABOUT_METADATA.authorName)
  })
})
