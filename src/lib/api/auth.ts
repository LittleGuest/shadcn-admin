import { api } from '@/lib/api/client'

export interface SessionUser {
  id: string
  accountNo: string
  username: string
  email: string
  role: string[]
  exp: number
  realName: string
  firstName: string
  lastName: string
  avatar?: string | null
  phoneNumber: string
  status: string
  introduction?: string | null
}

export interface LoginResponse {
  token: string
  user: SessionUser
}

export interface CodeResponse {
  target: string
  expiresIn: number
  devCode?: string
}

export interface QrCreateResponse {
  id: string
  url: string
  expiresAt: number
}

export interface QrStatusResponse {
  status: 'pending' | 'confirmed' | 'expired'
  expiresAt: number
  token?: string
  user?: SessionUser
}

export const authApi = {
  login: (email: string, password: string) =>
    api.post<LoginResponse>(
      '/auth/login',
      { email, password },
      { skipAuth: true }
    ),
  register: (email: string, password: string) =>
    api.post<LoginResponse>(
      '/auth/register',
      { email, password },
      { skipAuth: true }
    ),
  me: () => api.get<SessionUser>('/auth/me'),
  logout: () => api.post<void>('/auth/logout'),
  refresh: () => api.post<LoginResponse>('/auth/refresh'),
  codes: () => api.get<string[]>('/auth/codes'),
  forgotPassword: (email: string) =>
    api.post<CodeResponse>(
      '/auth/forgot-password',
      { email },
      { skipAuth: true }
    ),
  verifyOtp: (email: string, code: string) =>
    api.post<LoginResponse>(
      '/auth/otp/verify',
      { email, code },
      { skipAuth: true }
    ),
  sendSmsCode: (mobile: string) =>
    api.post<CodeResponse>('/auth/sms/send', { mobile }, { skipAuth: true }),
  codeLogin: (mobile: string, code: string) =>
    api.post<LoginResponse>(
      '/auth/code-login',
      { mobile, code },
      { skipAuth: true }
    ),
  createQrCode: () =>
    api.post<QrCreateResponse>('/auth/qrcode', undefined, { skipAuth: true }),
  pollQrCode: (id: string) =>
    api.get<QrStatusResponse>(`/auth/qrcode/${id}`, { skipAuth: true }),
  confirmQrCode: (id: string) =>
    api.post<void>(`/auth/qrcode/${id}/confirm`),
}
