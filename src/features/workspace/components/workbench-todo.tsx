import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import type { WorkbenchTodoItem } from '../types'

type WorkbenchTodoProps = {
  title: string
  items: WorkbenchTodoItem[]
  className?: string
}

/**
 * Todo list, mirroring vben's `WorkbenchTodo`. Checking an item strikes it
 * through and dims it.
 */
export function WorkbenchTodo({ title, items, className }: WorkbenchTodoProps) {
  const [todos, setTodos] = useState(items)

  const toggle = (index: number) => {
    setTodos((current) =>
      current.map((item, i) =>
        i === index ? { ...item, completed: !item.completed } : item
      )
    )
  }

  return (
    <Card className={cn('gap-0', className)}>
      <CardHeader className='pb-6'>
        <CardTitle className='text-lg'>{title}</CardTitle>
      </CardHeader>
      <CardContent className='p-5 pt-0'>
        <ul className='w-full divide-y divide-border' role='list'>
          {todos.map((item, index) => (
            <li
              key={item.title}
              className={cn(
                'flex cursor-pointer justify-between gap-x-6 py-5',
                item.completed && 'line-through opacity-60 select-none'
              )}
            >
              <div className='flex min-w-0 items-center gap-x-4'>
                <Checkbox
                  checked={item.completed}
                  onCheckedChange={() => toggle(index)}
                  aria-label={item.title}
                />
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
