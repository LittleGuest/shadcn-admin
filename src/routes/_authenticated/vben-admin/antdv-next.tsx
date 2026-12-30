import { createFileRoute } from '@tanstack/react-router'
import { IframePage } from '@/features/iframe'

export const Route = createFileRoute('/_authenticated/vben-admin/antdv-next')({
  component: IframePage,
})
