import { api } from '@/lib/api/client'

export interface ApiUser {
  id: string
  firstName: string
  lastName: string
  username: string
  email: string
  phoneNumber: string
  status: 'active' | 'inactive' | 'invited' | 'suspended'
  role: 'superadmin' | 'admin' | 'cashier' | 'manager'
  createdAt: string
  updatedAt: string
}

export interface UserInput {
  firstName: string
  lastName: string
  username: string
  email: string
  phoneNumber: string
  role: string
  password?: string
  status?: string
}

export interface InviteInput {
  email: string
  role: string
  desc?: string
}

export const usersApi = {
  list: () => api.get<ApiUser[]>('/users'),
  create: (input: UserInput) => api.post<ApiUser>('/users', input),
  invite: (input: InviteInput) => api.post<ApiUser>('/users/invite', input),
  update: (id: string, input: UserInput) =>
    api.patch<ApiUser>(`/users/${id}`, input),
  remove: (id: string) => api.delete<void>(`/users/${id}`),
  removeMany: (ids: string[]) => api.delete<void>('/users', { ids }),
}
