import { useContentWidth } from '@/hooks/use-content-width'
import { usePageTransition } from '@/hooks/use-page-transition'
import { cn } from '@/lib/utils'

type MainProps = React.HTMLAttributes<HTMLElement> & {
  fixed?: boolean
  fluid?: boolean
  ref?: React.Ref<HTMLElement>
}

/**
 * Layout-level content wrapper, mirroring vben's `layout-content.vue`: it owns
 * the compact content width and the page transition preset. Pages that render a
 * title bar use `Page`, which brings this padding itself.
 */
export function Main({ fixed, className, fluid, style, ...props }: MainProps) {
  const { compact, style: widthStyle } = useContentWidth(fluid)
  const transition = usePageTransition()

  return (
    <main
      key={transition.key}
      data-layout={fixed ? 'fixed' : 'auto'}
      data-content-compact={compact ? 'compact' : 'wide'}
      style={widthStyle ? { ...widthStyle, ...style } : style}
      className={cn(
        // vben's headless pages (`views/dashboard/analytics`, `workspace`, ...)
        // carry `p-5` themselves; `Page` brings its own padding.
        'p-5',

        // Apply the selected page transition preset (matches vben).
        transition.className,

        // If layout is fixed, make the main container flex and grow
        fixed && 'flex grow flex-col overflow-hidden',

        className
      )}
      {...props}
    />
  )
}
