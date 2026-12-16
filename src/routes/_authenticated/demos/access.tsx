import { createFileRoute } from '@tanstack/react-router'
import { AccessDemo } from '@/features/demos/access'

export const Route = createFileRoute('/_authenticated/demos/access')({
  validateSearch: (search: Record<string, unknown>) => ({
    detail:
      typeof search.detail === 'number' && Number.isFinite(search.detail)
        ? search.detail
        : undefined,
  }),
  component: AccessDemo,
})
