import { createFileRoute } from '@tanstack/react-router'
import { AccessDemo } from '@/features/demos/access'

export const Route = createFileRoute('/_authenticated/demos/access')({
  component: AccessDemo,
})
