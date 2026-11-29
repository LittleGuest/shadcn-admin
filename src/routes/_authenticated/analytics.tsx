import { createFileRoute } from '@tanstack/react-router'
import { AnalyticsDashboard } from '@/features/dashboard/analytics'

export const Route = createFileRoute('/_authenticated/analytics')({
  component: AnalyticsDashboard,
})
