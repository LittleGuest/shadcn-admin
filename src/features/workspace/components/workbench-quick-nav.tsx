import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { WorkbenchQuickNavItem } from '../types'

type WorkbenchQuickNavProps = {
  title: string
  items: WorkbenchQuickNavItem[]
  onClick?: (item: WorkbenchQuickNavItem) => void
  className?: string
}

/**
 * Quick navigation grid, mirroring vben's `WorkbenchQuickNav`.
 */
export function WorkbenchQuickNav({
  title,
  items,
  onClick,
  className,
}: WorkbenchQuickNavProps) {
  return (
    <Card className={cn('gap-0', className)}>
      <CardHeader className='pb-6'>
        <CardTitle className='text-lg'>{title}</CardTitle>
      </CardHeader>
      <CardContent className='flex flex-wrap p-0'>
        {items.map((item, index) => {
          const Icon = item.icon

          return (
            <button
              key={item.title}
              type='button'
              onClick={() => onClick?.(item)}
              className={cn(
                'group flex w-1/3 cursor-pointer flex-col items-center justify-center border-e border-t border-border py-8 hover:shadow-xl',
                index % 3 === 2 && 'border-e-0',
                index < 3 && 'border-b-0',
                index > 2 && 'pb-4',
                index === items.length - 3 && 'rounded-bl-xl',
                index === items.length - 1 && 'rounded-br-xl'
              )}
            >
              <Icon
                className='size-7 transition-all duration-300 group-hover:scale-125'
                style={item.color ? { color: item.color } : undefined}
                aria-hidden='true'
              />
              <span className='mt-2 max-w-full truncate text-base'>
                {item.title}
              </span>
            </button>
          )
        })}
      </CardContent>
    </Card>
  )
}
