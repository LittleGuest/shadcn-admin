import { createFileRoute } from '@tanstack/react-router'
import { CodeLogin } from '@/features/auth/code-login'

export const Route = createFileRoute('/(auth)/code-login')({
  component: CodeLogin,
})
