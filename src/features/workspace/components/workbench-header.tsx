import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

type WorkbenchHeaderProps = {
  avatar?: string
  name: string
  title: React.ReactNode
  description: React.ReactNode
  className?: string
}

const stats = [
  { key: 'todo', value: '2/10' },
  { key: 'project', value: '8' },
  { key: 'team', value: '300' },
] as const

/**
 * Greeting header of the workbench page, mirroring vben's `WorkbenchHeader`:
 * avatar + greeting on the left, quick counters on the right.
 */
export function WorkbenchHeader({
  avatar,
  name,
  title,
  description,
  className,
}: WorkbenchHeaderProps) {
  const { t } = useTranslation()

  return (
    <div
      className={cn(
        'rounded-xl border bg-card p-4 py-6 shadow-sm lg:flex',
        className
      )}
    >
      {avatar && (
        <Avatar className='size-20'>
          <AvatarImage src={avatar} alt={name} />
          <AvatarFallback>{name.slice(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
      )}
      <div className='flex flex-col justify-center md:ms-6 md:mt-0'>
        <h1 className='text-base font-semibold md:text-xl'>{title}</h1>
        <span className='mt-1 text-foreground/80'>{description}</span>
      </div>
      <div className='mt-4 flex flex-1 justify-end md:mt-0'>
        {stats.map((item, index) => (
          <div
            key={item.key}
            className={cn(
              'flex flex-col justify-center text-right',
              index === 1 && 'mx-12 md:mx-16',
              index === 2 && 'mr-4 md:mr-10'
            )}
          >
            <span className='text-foreground/80'>
              {t(`dashboard.workspace.stats.${item.key}`)}
            </span>
            <span className='text-2xl'>{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
