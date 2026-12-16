import { api } from '@/lib/api/client'

export interface ApiTask {
  id: string
  title: string
  status: 'backlog' | 'todo' | 'in progress' | 'done' | 'canceled'
  label: 'bug' | 'feature' | 'documentation'
  priority: 'low' | 'medium' | 'high'
  description: string
  assignee: string
  dueDate: string | null
  createdAt: string
  updatedAt: string
}

export interface TaskInput {
  title: string
  status?: string
  label?: string
  priority?: string
  description?: string
  assignee?: string
  dueDate?: string
}

export const tasksApi = {
  list: () => api.get<ApiTask[]>('/tasks'),
  create: (input: TaskInput) => api.post<ApiTask>('/tasks', input),
  update: (id: string, input: TaskInput) =>
    api.patch<ApiTask>(`/tasks/${id}`, input),
  remove: (id: string) => api.delete<void>(`/tasks/${id}`),
  removeMany: (ids: string[]) => api.post<void>('/tasks/bulk-delete', { ids }),
  importCsv: (content: string) =>
    api.post<ApiTask[]>('/tasks/import', { content }),
}
