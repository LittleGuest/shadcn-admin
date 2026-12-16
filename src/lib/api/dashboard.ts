import { api } from '@/lib/api/client'

export interface OverviewMetric {
  key: string
  total: number
  value: number
}

export interface TrendSeries {
  labels: string[]
  visits: number[]
  trends: number[]
}

export interface VisitsRadar {
  indicators: string[]
  visits: number[]
  trends: number[]
}

export interface SourceMetric {
  key: string
  value: number
}

export interface AnalyticsData {
  overview: OverviewMetric[]
  trends: TrendSeries
  monthlyVisits: number[]
  visitsData: VisitsRadar
  visitsSource: SourceMetric[]
  visitsSales: SourceMetric[]
}

export interface WorkspaceProject {
  title: string
  content: string
  group: string
  date: string
  color: string
  icon: string
  url: string | null
}

export interface WorkspaceTodo {
  id: number
  completed: boolean
  content: string
  date: string
  title: string
}

export interface WorkspaceTrend {
  avatar: string
  content: string
  date: string
  title: string
}

export interface WorkspaceData {
  stats: { todo: string; project: string; team: string }
  projects: WorkspaceProject[]
  quickNav: Array<{ key: string; color: string; title: string; url: string }>
  todos: WorkspaceTodo[]
  trends: WorkspaceTrend[]
  visitsSource: SourceMetric[]
}

export const dashboardApi = {
  analytics: () => api.get<AnalyticsData>('/dashboard/analytics'),
  workspace: () => api.get<WorkspaceData>('/dashboard/workspace'),
  toggleTodo: (id: number, completed: boolean) =>
    api.patch<void>(`/workspace/todos/${id}`, { completed }),
}
