import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { WorkbenchProjectItem } from '../types'

type WorkbenchProjectProps = {
  title: string
  items: WorkbenchProjectItem[]
  onClick?: (item: WorkbenchProjectItem) => void
  className?: string
}

/**
 * Project grid, mirroring vben's `WorkbenchProject`. Cells share a 3-column
 * grid border and highlight with a shadow on hover.
 */
export function WorkbenchProject({
  title,
  items,
  onClick,
  className,
}: WorkbenchProjectProps) {
  return (
    <Card className={cn('gap-0', className)}>
      <CardHeader className='pb-6'>
        <CardTitle className='text-lg'>{title}</CardTitle>
      </CardHeader>
      <CardContent className='flex flex-wrap p-0'>
        {items.map((item, index) => {
          const Icon = item.icon
          const lastRowStart = index >= items.length - 3 && index % 3 === 0

          return (
            <button
              key={item.title}
              type='button'
              onClick={() => onClick?.(item)}
              className={cn(
                'group w-full cursor-pointer border-e border-t border-b border-border p-4 text-start transition-all hover:shadow-xl md:w-1/2 lg:w-1/3',
                index % 3 === 2 && 'border-e-0',
                index > 2 && 'border-t-0 pb-4',
                lastRowStart && 'rounded-bl-xl',
                index === items.length - 1 && index % 3 === 2 && 'rounded-br-xl'
              )}
            >
              <div className='flex items-center'>
                <Icon
                  className='size-8 shrink-0 transition-all duration-300 group-hover:scale-110'
                  style={item.color ? { color: item.color } : undefined}
                  aria-hidden='true'
                />
                <span className='ms-4 text-lg font-medium'>{item.title}</span>
              </div>
              <div className='mt-4 flex h-10 text-foreground/80'>
                {item.content}
              </div>
              <div className='flex justify-between text-foreground/80'>
                <span>{item.group}</span>
                <span>{item.date}</span>
              </div>
            </button>
          )
        })}
      </CardContent>
    </Card>
  )
}
