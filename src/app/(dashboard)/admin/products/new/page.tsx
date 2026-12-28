// src/app/(dashboard)/admin/products/new/page.tsx
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { ProductForm } from '@/components/admin/ProductForm'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

async function getFormData() {
  const [categoriesRaw, brands, sizeOptions, occasions] = await Promise.all([
    db.category.findMany({
      where: { parentId: null },
      include: { children: { orderBy: { name: 'asc' } } },
      orderBy: { name: 'asc' },
    }),
    db.brand.findMany({ orderBy: { name: 'asc' } }),
    db.sizeOption.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { label: 'asc' }],
      select: { id: true, label: true, ageGroup: true },
    }),
    db.occasion.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: { id: true, name: true, slug: true },
    }),
  ])
  return { categories: categoriesRaw, brands, sizeOptions, occasions }
}

export default async function NewProductPage() {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') redirect('/')

  const { categories, brands, sizeOptions, occasions } = await getFormData()

  return (
    <div className="mx-auto max-w-5xl p-5 pt-20 sm:p-6 lg:pt-8">
      <div className="mb-5 flex items-center gap-3">
        <Link
          href="/admin/products"
          className="flex items-center gap-1 text-sm text-plum/70 transition-colors hover:text-rose-deep"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Products
        </Link>
      </div>

      <div className="mb-6">
        <h1 className="font-heading text-headline-md font-semibold text-plum">
          Add New Product
        </h1>
        <p className="mt-0.5 text-body-md text-muted-foreground">
          Add a frock with its colours, sizes, stock and occasions.
        </p>
      </div>

      <ProductForm
        categories={categories}
        brands={brands}
        sizeOptions={sizeOptions}
        occasions={occasions}
      />
    </div>
  )
}
