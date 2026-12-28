// src/app/(shop)/layout.tsx
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { WhatsAppButton } from '@/components/shared/WhatsAppButton'
import { BottomNav } from '@/components/layout/BottomNav'
import { db } from '@/lib/db'
import type { Category } from '@prisma/client'
import { CartDrawer } from '@/components/cart/CartDrawer'

type CategoryWithChildren = Category & { children: Category[] }

async function getCategories(): Promise<CategoryWithChildren[]> {
  try {
    const categories = await db.category.findMany({
      where: { parentId: null, isActive: true },
      include: {
        children: {
          where: { isActive: true },
          orderBy: { name: 'asc' },
        },
      },
      orderBy: { name: 'asc' },
    })
    return categories
  } catch {
    return []
  }
}

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const categories = await getCategories()

  return (
    <>
      <Navbar categories={categories} />
      <main className="bg-surface-page min-h-screen pb-16 md:pb-0">
        {children}
      </main>
      <Footer />
      <WhatsAppButton />
      <BottomNav />
      <CartDrawer />
    </>
  )
}