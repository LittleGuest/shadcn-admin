import { cn } from '@/lib/utils'
import { useEffectiveLayoutType, useLayout } from '@/context/layout-provider'
import { Copyright } from './copyright'

// Height matches vben's default `footer.height` (32px).
const FOOTER_HEIGHT = 32

type FooterProps = React.HTMLAttributes<HTMLElement>

/**
 * Bottom layout region, rendered below the page content.
 * Hidden entirely unless `footer.enable` is turned on in preferences.
 */
export function Footer({ className, style, ...props }: FooterProps) {
  const { footerEnabled, footerFixed } = useLayout()
  const layoutType = useEffectiveLayoutType()

  // vben hides the footer in the `full-content` preset.
  if (!footerEnabled || layoutType === 'full-content') return null

  return (
    <footer
      data-slot='layout-footer'
      style={{ height: FOOTER_HEIGHT, ...style }}
      className={cn(
        // vben renders the footer on the deep content surface, so it blends
        // with the scroll region instead of the cards above it.
        'relative flex w-full items-center justify-center bg-background-deep px-4 text-xs text-muted-foreground',
        footerFixed ? 'sticky bottom-0 z-30 border-t' : 'mt-auto',
        className
      )}
      {...props}
    >
      <Copyright />
    </footer>
  )
}
