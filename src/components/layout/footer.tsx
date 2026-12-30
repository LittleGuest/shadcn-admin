import { LAYOUT_FOOTER_HEIGHT } from '@/lib/layout-metrics'
import { cn } from '@/lib/utils'
import { useEffectiveLayoutType, useLayout } from '@/context/layout-provider'
import { Copyright } from './copyright'

const FOOTER_HEIGHT = LAYOUT_FOOTER_HEIGHT

type FooterProps = React.HTMLAttributes<HTMLElement>

export function Footer({ className, style, ...props }: FooterProps) {
  const { footerEnabled, footerFixed } = useLayout()
  const layoutType = useEffectiveLayoutType()

  if (!footerEnabled || layoutType === 'full-content') return null

  return (
    <footer
      data-slot='layout-footer'
      style={{ height: FOOTER_HEIGHT, ...style }}
      className={cn(
        'relative flex w-full items-center justify-center bg-background-deep px-4 text-xs text-muted-foreground',
        footerFixed
          ? 'sticky bottom-0 z-[var(--app-footer-z-index,30)] border-t'
          : 'mt-auto',
        className
      )}
      {...props}
    >
      <Copyright />
    </footer>
  )
}
