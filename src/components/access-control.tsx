import type { ReactNode } from 'react'
import { useAccess } from '@/hooks/use-access'

type AccessControlProps = {
  codes?: string[]
  type?: 'code' | 'role'
  fallback?: ReactNode
  children: ReactNode
}

export function AccessControl({
  codes = [],
  type = 'role',
  fallback = null,
  children,
}: AccessControlProps) {
  const { hasAccessByCodes, hasAccessByRoles } = useAccess()

  if (!codes.length) return <>{children}</>

  const allowed =
    type === 'role' ? hasAccessByRoles(codes) : hasAccessByCodes(codes)

  return <>{allowed ? children : fallback}</>
}
