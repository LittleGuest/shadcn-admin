import { createFileRoute } from '@tanstack/react-router'
import { QrcodeLogin } from '@/features/auth/qrcode-login'

export const Route = createFileRoute('/(auth)/qrcode-login')({
  component: QrcodeLogin,
})
