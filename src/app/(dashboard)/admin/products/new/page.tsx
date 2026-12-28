// src/app/(dashboard)/admin/products/new/page.tsx
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { ProductForm } from '@/components/admin/ProductForm'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

async function getFormData() {
  const [categoriesRaw, brands] = await Promise.all([
    db.category.findMany({
      where: { parentId: null },
      include: { children: { orderBy: { name: 'asc' } } },
      orderBy: { name: 'asc' },
    }),
    db.brand.findMany({ orderBy: { name: 'asc' } }),
  ])
  return { categories: categoriesRaw, brands }
}

export default async function NewProductPage() {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') redirect('/')

  const { categories, brands } = await getFormData()

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/admin/products"
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-brand transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Products
        </Link>
      </div>

      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Add New Product</h1>
        <p className="text-sm text-gray-500 mt-0.5">Fill in the details below to add a new product to the store</p>
      </div>

      <ProductForm categories={categories} brands={brands} />
    </div>
  )
}