import { createFileRoute } from '@tanstack/react-router'
import { AccessDemo } from '@/features/demos/access'

export const Route = createFileRoute('/_authenticated/demos/access')({
  validateSearch: (search: Record<string, unknown>) => ({
    // `?detail=N` opens a second, third… tab of the same route, which the
    // page uses to demonstrate `meta.maxNumOfOpenTab`.
    detail:
      typeof search.detail === 'number' && Number.isFinite(search.detail)
        ? search.detail
        : undefined,
  }),
  component: AccessDemo,
})
