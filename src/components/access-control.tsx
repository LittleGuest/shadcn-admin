import type { ReactNode } from 'react'
import { useAccess } from '@/hooks/use-access'

type AccessControlProps = {
  /** Roles (`type="role"`) or permission codes (`type="code"`) allowed in. */
  codes?: string[]
  /** Which check to run. Mirrors vben's `AccessControl`, default `role`. */
  type?: 'code' | 'role'
  /** Rendered instead of the children when the check fails. */
  fallback?: ReactNode
  children: ReactNode
}

/**
 * vben's `AccessControl` component: fine-grained, per-element permission.
 * Without `codes` the children always render, exactly like vben's `<slot>`.
 */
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
