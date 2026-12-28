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
      colors: { orderBy: { sortOrder: 'asc' } },
      variants: {
        include: {
          color: { select: { id: true, name: true } },
          size: { select: { id: true, label: true } },
        },
        orderBy: [{ name: 'asc' }, { value: 'asc' }],
      },
      sizeChart: true,
      occasions: { select: { occasionId: true } },
    },
  })
}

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

export default async function EditProductPage({
  params,
}: {
  params: { id: string }
}) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') redirect('/')

  const [product, { categories, brands, sizeOptions, occasions }] =
    await Promise.all([getProduct(params.id), getFormData()])

  if (!product) notFound()

  const initialData = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    fabric: product.fabric,
    careInstructions: product.careInstructions,
    categoryId: product.categoryId,
    brandId: product.brandId,
    price: Number(product.price),
    comparePrice: product.comparePrice ? Number(product.comparePrice) : null,
    sku: product.sku,
    stock: product.stock,
    images: product.images,
    isFeatured: product.isFeatured,
    isActive: product.isActive,
    colors: product.colors.map((c) => ({
      id: c.id,
      name: c.name,
      hex: c.hex,
      images: c.images,
      sortOrder: c.sortOrder,
      isActive: c.isActive,
    })),
    variants: product.variants.map((v) => ({
      id: v.id,
      colorId: v.colorId,
      colorName: v.color?.name ?? null,
      sizeId: v.sizeId,
      name: v.name,
      value: v.value,
      priceModifier: Number(v.priceModifier),
      stock: v.stock,
      sku: v.sku,
      isActive: v.isActive,
    })),
    sizeChart: product.sizeChart.map((row) => ({
      sizeId: row.sizeId,
      chest: row.chest !== null ? Number(row.chest) : null,
      length: row.length !== null ? Number(row.length) : null,
      unit: row.unit,
    })),
    occasionIds: product.occasions.map((o) => o.occasionId),
  }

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
          Edit Product
        </h1>
        <p className="mt-0.5 font-mono text-body-md text-muted-foreground">
          {product.name} · SKU: {product.sku}
        </p>
      </div>

      <ProductForm
        key={product.id}
        productId={params.id}
        initialData={initialData}
        categories={categories}
        brands={brands}
        sizeOptions={sizeOptions}
        occasions={occasions}
      />
    </div>
  )
}
