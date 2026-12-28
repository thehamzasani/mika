// src/app/(dashboard)/admin/layout.tsx
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { AdminSidebar } from '@/components/admin/AdminSidebar'

export const dynamic = 'force-dynamic'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  if (!session?.user || session.user.role !== 'ADMIN') {
    redirect('/')
  }

  return (
    <div className="min-h-screen bg-surface-page">
      <AdminSidebar user={session.user} />
      <main className="lg:ml-56 min-h-screen">
        {children}
      </main>
    </div>
  )
}   