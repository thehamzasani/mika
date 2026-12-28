// src/app/(shop)/layout.tsx
import { brand } from '@/config/brand'
import { AnnouncementBar } from '@/components/layout/AnnouncementBar'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { WhatsAppButton } from '@/components/shared/WhatsAppButton'
import { BottomNav } from '@/components/layout/BottomNav'

// Storefront chrome (announcement bar, footer delivery threshold) and catalog
// data are admin-managed in the database, so render on request.
export const dynamic = 'force-dynamic'

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      {brand.announcementBar.enabled && <AnnouncementBar />}
      <Navbar />
      <main className="min-h-screen bg-cream pb-16 md:pb-0">{children}</main>
      <Footer />
      <WhatsAppButton />
      <BottomNav />
    </>
  )
}
