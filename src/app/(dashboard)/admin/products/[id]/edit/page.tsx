// src/app/(dashboard)/admin/products/[id]/edit/page.tsx
import { auth } from '@/lib/auth'
import { redirect, notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { ProductForm } from '@/components/admin/ProductForm'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

async function getProduct(id: string) {
  return db.product.findUnique({
    where: { id },
    include: {
      variants: {
        orderBy: [{ name: 'asc' }, { value: 'asc' }],
      },
    },
  })
}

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

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') redirect('/')

  const [product, { categories, brands }] = await Promise.all([
    getProduct(params.id),
    getFormData(),
  ])

  if (!product) notFound()

  const initialData = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    categoryId: product.categoryId,
    brandId: product.brandId,
    price: Number(product.price),
    comparePrice: product.comparePrice ? Number(product.comparePrice) : null,
    sku: product.sku,
    stock: product.stock,
    images: product.images,
    isFeatured: product.isFeatured,
    isActive: product.isActive,
    specs: product.specs as Record<string, string> | null,
    variants: product.variants.map(v => ({
      id: v.id,
      name: v.name,
      value: v.value,
      priceModifier: Number(v.priceModifier),
      stock: v.stock,
      sku: v.sku,
      isActive: v.isActive,
    })),
  }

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
        <h1 className="text-xl font-bold text-gray-900">Edit Product</h1>
        <p className="text-sm text-gray-500 mt-0.5 font-mono">{product.name} · SKU: {product.sku}</p>
      </div>

      <ProductForm productId={params.id} initialData={initialData} categories={categories} brands={brands} />
    </div>
  )
}