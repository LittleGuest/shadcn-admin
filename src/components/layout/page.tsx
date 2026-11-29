import { useContentWidth } from '@/hooks/use-content-width'
import { usePageTransition } from '@/hooks/use-page-transition'
import { cn } from '@/lib/utils'

type PageProps = React.ComponentProps<'div'> & {
  /** Page title rendered inside the header bar. */
  title?: React.ReactNode
  /** Secondary line under the title. */
  description?: React.ReactNode
  /** Right-aligned actions, e.g. the primary buttons of a table page. */
  extra?: React.ReactNode
  /** Sticky footer bar, painted with the same `bg-card` surface as the header. */
  footer?: React.ReactNode
  headerClassName?: string
  /** Ignore the `app.contentCompact` preference (full-bleed pages). */
  fluid?: boolean
  /**
   * Fill the viewport instead of growing with the document, so the content
   * region scrolls on its own. Mirrors vben's `auto-content-height` mode.
   */
  fixed?: boolean
}

/**
 * Page shell, mirroring vben's `common-ui/page.vue`:
 *
 * - header: `border-b border-border bg-card px-6 py-4`, title `text-lg
 *   font-semibold` followed by a muted description, actions bottom-aligned
 * - content: `p-4` on the deep layout background
 * - optional footer: `bg-card px-6 py-4`
 *
 * The header is only rendered when a title, a description or `extra` is given,
 * so pages without a header keep the plain padded content region.
 */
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
