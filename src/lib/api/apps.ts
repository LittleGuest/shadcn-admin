import { api } from '@/lib/api/client'

export interface ApiApp {
  id: number
  name: string
  logo: string
  descriptionKey: string
  connected: boolean
}

export const appsApi = {
  list: () => api.get<ApiApp[]>('/apps'),
  setConnection: (id: number, connected: boolean) =>
    api.patch<ApiApp>(`/apps/${id}/connection`, { connected }),
}
