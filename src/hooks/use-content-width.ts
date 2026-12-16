import { CONTENT_COMPACT_WIDTH, useContentCompact } from '@/context/layout-provider'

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
