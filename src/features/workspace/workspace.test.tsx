import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { WorkbenchProject } from './components/workbench-project'
import { WorkbenchQuickNav } from './components/workbench-quick-nav'
import { WorkbenchTrends } from './components/workbench-trends'
import type { WorkbenchProjectItem } from './types'

describe('WorkbenchProject', () => {
  it('renders every project and forwards clicks', async () => {
    const onClick = vi.fn()
    const items: WorkbenchProjectItem[] = [
      {
        content: 'first',
        date: '2021-04-01',
        group: 'group-a',
        icon: () => null,
        title: 'Alpha',
        url: 'https://example.com',
      },
      {
        content: 'second',
        date: '2021-04-02',
        group: 'group-b',
        icon: () => null,
        title: 'Beta',
        url: 'https://example.org',
      },
    ]

    const screen = await render(
      <WorkbenchProject title='Projects' items={items} onClick={onClick} />
    )

    await expect.element(screen.getByText('Alpha')).toBeInTheDocument()
    await expect.element(screen.getByText('Beta')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /alpha/i }))

    expect(onClick).toHaveBeenCalledWith(items[0])
  })
})

describe('WorkbenchQuickNav', () => {
  it('renders every quick navigation entry', async () => {
    const screen = await render(
      <WorkbenchQuickNav
        title='Quick Nav'
        items={[
          { icon: () => null, title: 'Home', url: '/' },
          { icon: () => null, title: 'Tasks', url: '/tasks' },
        ]}
      />
    )

    await expect.element(screen.getByText('Home')).toBeInTheDocument()
    await expect.element(screen.getByText('Tasks')).toBeInTheDocument()
  })
})

describe('WorkbenchTrends', () => {
  it('renders the activity feed items', async () => {
    const screen = await render(
      <WorkbenchTrends
        title='Latest Activity'
        items={[
          {
            avatar: 'WB',
            content: <span>created a project</span>,
            date: 'just now',
            title: 'William',
          },
        ]}
      />
    )

    await expect.element(screen.getByText('William')).toBeInTheDocument()
    await expect
      .element(screen.getByText('created a project'))
      .toBeInTheDocument()
    await expect.element(screen.getByText('just now')).toBeInTheDocument()
  })
})
