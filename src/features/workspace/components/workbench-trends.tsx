import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { WorkbenchTrendItem } from '../types'

type WorkbenchTrendsProps = {
  title: string
  items: WorkbenchTrendItem[]
  className?: string
}

/**
 * Activity feed, mirroring vben's `WorkbenchTrends`.
 */
export function WorkbenchTrends({
  title,
  items,
  className,
}: WorkbenchTrendsProps) {
  return (
    <Card className={cn('gap-0', className)}>
      <CardHeader className='pb-6'>
        <CardTitle className='text-lg'>{title}</CardTitle>
      </CardHeader>
      <CardContent className='p-5 pt-0'>
        <ul className='w-full divide-y divide-border' role='list'>
          {items.map((item) => (
            <li
              key={item.title + item.date}
              className='flex justify-between gap-x-6 py-5'
            >
              <div className='flex min-w-0 items-center gap-x-4'>
                <Avatar className='size-10 flex-none'>
                  <AvatarFallback>{item.avatar}</AvatarFallback>
                </Avatar>
                <div className='min-w-0 flex-auto'>
                  <p className='text-sm/6 font-semibold text-foreground'>
                    {item.title}
                  </p>
                  <p className='mt-1 truncate text-xs/5 text-foreground/80'>
                    {item.content}
                  </p>
                </div>
              </div>
              <div className='hidden h-full shrink-0 sm:flex sm:flex-col sm:items-end'>
                <span className='mt-6 text-xs/6 text-foreground/80'>
                  {item.date}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
