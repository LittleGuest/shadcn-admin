import { api } from '@/lib/api/client'

export interface ProfileData {
  id: string
  accountNo: string
  username: string
  email: string
  phoneNumber: string
  realName: string
  avatar: string | null
  introduction: string | null
  businessRole: string
  roles: string[]
  notificationSettings: Record<string, unknown>
  securitySettings: Record<string, unknown>
  appSettings: Record<string, unknown>
}

export interface ProfileUpdateInput {
  realName?: string
  username?: string
  introduction?: string
  avatar?: string
}

export const profileApi = {
  get: () => api.get<ProfileData>('/profile'),
  update: (input: ProfileUpdateInput) =>
    api.patch<ProfileData>('/profile', input),
  changePassword: (currentPassword: string, newPassword: string) =>
    api.patch<void>('/profile/password', { currentPassword, newPassword }),
  updateSettings: (input: {
    notificationSettings?: Record<string, unknown>
    securitySettings?: Record<string, unknown>
    appSettings?: Record<string, unknown>
  }) => api.patch<ProfileData>('/profile/settings', input),
}
