import { CONTENT_COMPACT_WIDTH, useContentCompact } from '@/context/layout-provider'

/**
 * Compact content width, mirroring vben's `app.contentCompact` preference: the
 * whole content region (page header included) is narrowed and centred.
 *
 * Pages that are full-bleed by design pass `fluid` to opt out, like vben's
 * chat/mail style views that ignore the compact width.
 */
export function useContentWidth(fluid?: boolean) {
  const contentCompact = useContentCompact()
  const compact = !fluid && contentCompact === 'compact'

  const style: React.CSSProperties | undefined = compact
    ? {
        width: '100%',
        maxWidth: CONTENT_COMPACT_WIDTH,
        marginInline: 'auto',
      }
    : undefined

  return { compact, style }
}
