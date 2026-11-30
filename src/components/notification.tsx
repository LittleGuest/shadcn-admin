import { forwardRef, useImperativeHandle, useState } from 'react'
import { type LinkProps, useNavigate } from '@tanstack/react-router'
import { Bell, CircleCheckBig, CircleX, MailCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'

/** Imperative handle mirroring vben's `defineExpose({ toggle })`. */
export type NotificationHandle = {
  toggle: () => void
}

type NotificationSeed = {
  id: number
  key: string
  avatar: string
  fallback: string
  isRead: boolean
  /** Route or URL opened when the item is clicked, matching vben's `item.link`. */
  link?: LinkProps['to'] | (string & {})
}

const initialNotifications: NotificationSeed[] = [
  {
    id: 1,
    key: 'weeklyReport',
    avatar: '/avatars/01.png',
    fallback: 'VB',
    isRead: true,
  },
  {
    id: 2,
    key: 'reply',
    avatar: '/avatars/02.png',
    fallback: 'ZY',
    isRead: false,
  },
  {
    id: 3,
    key: 'comment',
    avatar: '/avatars/03.png',
    fallback: 'QL',
    isRead: false,
  },
  {
    id: 4,
    key: 'todo',
    avatar: '/avatars/04.png',
    fallback: 'TD',
    isRead: false,
  },
  {
    id: 5,
    key: 'workspaceLink',
    avatar: '/avatars/05.png',
    fallback: 'WS',
    isRead: false,
    link: '/workspace',
  },
  {
    id: 6,
    key: 'externalLink',
    avatar: '/avatars/05.png',
    fallback: 'EL',
    isRead: false,
    link: 'https://doc.vben.pro',
  },
]

export const Notification = forwardRef<NotificationHandle>(
  function Notification(_props, ref) {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const [notifications, setNotifications] = useState(initialNotifications)
    const [open, setOpen] = useState(false)

    useImperativeHandle(ref, () => ({
      toggle: () => setOpen((value) => !value),
    }))

    const hasUnread = notifications.some((item) => !item.isRead)

    const markAsRead = (id: number) => {
      setNotifications((items) =>
        items.map((item) => (item.id === id ? { ...item, isRead: true } : item))
      )
    }

    // vben navigates when the item has a link (external links open a new tab,
    // internal links use the router); items without a link are marked read.
    const handleItemClick = (item: NotificationSeed) => {
      if (item.link) {
        if (/^https?:\/\//.test(item.link)) {
          window.open(item.link, '_blank', 'noopener,noreferrer')
        } else {
          void navigate({ to: item.link })
        }
        return
      }
      markAsRead(item.id)
    }

    const remove = (id: number) => {
      setNotifications((items) => items.filter((item) => item.id !== id))
    }

    const markAllAsRead = () => {
      setNotifications((items) =>
        items.map((item) => ({ ...item, isRead: true }))
      )
    }

    const clear = () => {
      setNotifications([])
    }

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              variant='ghost'
              size='icon'
              className='group relative scale-95 rounded-full'
              aria-label={t('common.notifications.ariaLabel')}
            />
          }
        >
          {hasUnread && (
            <span className='absolute end-1.5 top-1.5 size-2 rounded-full bg-primary' />
          )}
          <Bell className='size-[1.2rem] group-hover:animate-[bell-ring_1s_both]' />
        </PopoverTrigger>
        <PopoverContent align='end' className='w-90 p-0'>
          <div className='flex items-center justify-between p-4 py-3'>
            <span className='text-foreground'>
              {t('common.notifications.title')}
            </span>
            <Button
              variant='ghost'
              size='icon'
              className='size-7'
              disabled={!hasUnread}
              aria-label={t('common.notifications.markAllAsRead')}
              onClick={markAllAsRead}
            >
              <MailCheck className='size-4' />
            </Button>
          </div>

          {notifications.length > 0 ? (
            <ScrollArea className='max-h-90'>
              <ul className='flex w-full flex-col'>
                {notifications.map((item) => (
                  <li
                    key={item.id}
                    className='relative flex w-full cursor-pointer items-start gap-5 border-t border-border p-3 hover:bg-accent'
                    onClick={() => handleItemClick(item)}
                  >
                    {!item.isRead && (
                      <span className='absolute end-2 top-2 size-2 rounded-sm bg-primary' />
                    )}
                    <Avatar className='size-10'>
                      <AvatarImage src={item.avatar} alt='' />
                      <AvatarFallback>{item.fallback}</AvatarFallback>
                    </Avatar>
                    <div className='flex flex-col gap-1 pe-10 leading-none'>
                      <p className='font-semibold'>
                        {t(`common.notifications.samples.${item.key}.title`)}
                      </p>
                      <p className='my-1 line-clamp-2 text-xs text-muted-foreground'>
                        {t(`common.notifications.samples.${item.key}.message`)}
                      </p>
                      <p className='line-clamp-2 text-xs text-muted-foreground'>
                        {t(`common.notifications.samples.${item.key}.date`)}
                      </p>
                    </div>
                    <div className='absolute end-3 top-1/2 flex -translate-y-1/2 flex-row gap-1'>
                      {item.isRead ? (
                        <Button
                          variant='ghost'
                          size='icon'
                          className='size-6 text-destructive'
                          aria-label={t('common.notifications.remove')}
                          onClick={(event) => {
                            event.stopPropagation()
                            remove(item.id)
                          }}
                        >
                          <CircleX className='size-4' />
                        </Button>
                      ) : (
                        <Button
                          variant='ghost'
                          size='icon'
                          className='size-6'
                          aria-label={t('common.notifications.markAsRead')}
                          onClick={(event) => {
                            event.stopPropagation()
                            markAsRead(item.id)
                          }}
                        >
                          <CircleCheckBig className='size-4' />
                        </Button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </ScrollArea>
          ) : (
            <div className='flex min-h-36 w-full items-center justify-center text-muted-foreground'>
              {t('common.notifications.empty')}
            </div>
          )}

          <div className='flex items-center justify-between border-t border-border px-4 py-3'>
            <Button
              variant='ghost'
              size='sm'
              disabled={notifications.length === 0}
              onClick={clear}
            >
              {t('common.notifications.clear')}
            </Button>
            <Button size='sm'>{t('common.notifications.viewAll')}</Button>
          </div>
        </PopoverContent>
      </Popover>
    )
  }
)
