import { useContentWidth } from '@/hooks/use-content-width'
import { usePageTransition } from '@/hooks/use-page-transition'
import { cn } from '@/lib/utils'

type PageProps = React.ComponentProps<'div'> & {
  title?: React.ReactNode
  description?: React.ReactNode
  extra?: React.ReactNode
  footer?: React.ReactNode
  headerClassName?: string
  fluid?: boolean
  fixed?: boolean
}

export function Page({
  title,
  description,
  extra,
  footer,
  headerClassName,
  fluid,
  fixed,
  className,
  style,
  children,
  ...props
}: PageProps) {
  const { style: widthStyle } = useContentWidth(fluid)
  const transition = usePageTransition()
  const hasHeader = Boolean(title || description || extra)

  return (
    <div
      key={transition.key}
      data-layout={fixed ? 'fixed' : 'auto'}
      style={widthStyle ? { ...widthStyle, ...style } : style}
      className={cn(
        'relative flex min-h-0 flex-col',
        fixed && 'h-full grow overflow-hidden',
        transition.className,
        className
      )}
      {...props}
    >
      {hasHeader && (
        <div
          data-layout-region='page-header'
          className={cn(
            'relative flex shrink-0 items-end border-b border-border bg-card px-6 py-4',
            headerClassName
          )}
        >
          <div className='flex-auto'>
            {title && (
              <h1 className='mb-2 flex text-lg font-semibold'>{title}</h1>
            )}
            {description && (
              <div className='text-muted-foreground'>{description}</div>
            )}
          </div>
          {extra && <div>{extra}</div>}
        </div>
      )}
      <div
        data-layout-region='page-content'
        className={cn('flex-1 p-4', fixed && 'min-h-0 overflow-y-auto')}
      >
        {children}
      </div>
      {footer && (
        <div
          data-layout-region='page-footer'
          className='flex shrink-0 items-center bg-card px-6 py-4'
        >
          {footer}
        </div>
      )}
    </div>
  )
}
