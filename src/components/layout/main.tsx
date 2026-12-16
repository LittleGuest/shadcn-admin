import { useContentWidth } from '@/hooks/use-content-width'
import { usePageTransition } from '@/hooks/use-page-transition'
import { cn } from '@/lib/utils'

type MainProps = React.HTMLAttributes<HTMLElement> & {
  fixed?: boolean
  fluid?: boolean
  ref?: React.Ref<HTMLElement>
}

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
        'p-5',

        transition.className,

        fixed && 'flex grow flex-col overflow-hidden',

        className
      )}
      {...props}
    />
  )
}
