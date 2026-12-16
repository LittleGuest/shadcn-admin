import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/lib/query-client'
import { Notification } from './notification'

const listMock = vi.hoisted(() => vi.fn())
const clearMock = vi.hoisted(() => vi.fn())

vi.mock('@/lib/api/notifications', () => ({
  notificationsApi: {
    list: listMock,
    markRead: vi.fn(() => Promise.resolve()),
    markAllRead: vi.fn(() => Promise.resolve()),
    remove: vi.fn(() => Promise.resolve()),
    clear: clearMock,
  },
}))

const seeded = [
  {
    id: 1,
    title: 'common.notifications.samples.weeklyReport.title',
    message: 'common.notifications.samples.weeklyReport.message',
    avatar: '/avatars/01.png',
    isRead: true,
    link: null,
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    title: 'common.notifications.samples.reply.title',
    message: 'common.notifications.samples.reply.message',
    avatar: '/avatars/02.png',
    isRead: false,
    link: null,
    createdAt: new Date().toISOString(),
  },
]

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  }
})

async function openNotifications() {
  const screen = await render(
    <QueryClientProvider client={queryClient}>
      <Notification />
    </QueryClientProvider>
  )
  await userEvent.click(
    screen.getByRole('button', { name: /^notifications$/i })
  )
  return screen
}

describe('Notification', () => {
  beforeEach(() => {
    queryClient.clear()
    clearMock.mockResolvedValue(undefined)
    listMock.mockResolvedValue(seeded)
  })

  it('opens the popover and lists notifications', async () => {
    const screen = await openNotifications()

    await expect
      .element(screen.getByText(/^you have 14 new weekly reports$/i))
      .toBeInTheDocument()
    await expect
      .element(screen.getByText(/^zhu pianyou replied to you$/i))
      .toBeInTheDocument()
  })

  it('clears all notifications and shows the empty state', async () => {
    listMock.mockResolvedValueOnce(seeded).mockResolvedValue([])
    const screen = await openNotifications()

    await userEvent.click(
      screen.getByRole('button', { name: /^clear notifications$/i })
    )

    await expect.element(screen.getByText(/^no data$/i)).toBeInTheDocument()
  })
})
