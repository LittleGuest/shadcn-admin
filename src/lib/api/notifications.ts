import { api } from '@/lib/api/client'

export interface ApiNotification {
  id: number
  title: string
  message: string
  avatar: string
  isRead: boolean
  link: string | null
  createdAt: string
}

export const notificationsApi = {
  list: () => api.get<ApiNotification[]>('/notifications'),
  markRead: (id: number) => api.patch<void>(`/notifications/${id}/read`),
  markAllRead: () => api.post<void>('/notifications/read-all'),
  remove: (id: number) => api.delete<void>(`/notifications/${id}`),
  clear: () => api.delete<void>('/notifications'),
}
