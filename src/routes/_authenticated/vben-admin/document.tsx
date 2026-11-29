import { createFileRoute } from '@tanstack/react-router'
import { IframePage } from '@/features/iframe'

/**
 * vben's `VbenDocument` route: an embedded page (`meta.iframeSrc`) rather than
 * a local component. The frame itself is rendered by `IframeRouterView`.
 */
export const Route = createFileRoute('/_authenticated/vben-admin/document')({
  component: IframePage,
})
