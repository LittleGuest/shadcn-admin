import { createFileRoute } from '@tanstack/react-router'
import { UserButton } from '@clerk/react'
import { HeaderUserSlotProvider } from '@/context/header-user-slot-provider'
import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'

export const Route = createFileRoute('/clerk/_authenticated')({
  // The layout renders the header, so the Clerk user button is injected above
  // it instead of being passed down by the page (vben has a single header).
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
