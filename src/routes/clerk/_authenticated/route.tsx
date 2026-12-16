import { createFileRoute } from '@tanstack/react-router'
import { UserButton } from '@clerk/react'
import { HeaderUserSlotProvider } from '@/context/header-user-slot-provider'
import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'

export const Route = createFileRoute('/clerk/_authenticated')({
  component: ClerkAuthenticatedLayout,
})

// eslint-disable-next-line react-refresh/only-export-components
function ClerkAuthenticatedLayout() {
  return (
    <HeaderUserSlotProvider value={<UserButton />}>
      <AuthenticatedLayout />
    </HeaderUserSlotProvider>
  )
}
