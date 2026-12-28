// src/lib/catalog.ts
// Shared Prisma selections, query helpers and mappers for storefront catalog.
import type { Prisma } from '@prisma/client'
import { db } from '@/lib/db'
import type { ProductCardData } from '@/types'

/**
 * Fields needed to render a product card. Keeps every storefront surface
 * (home, catalog, category, search, wishlist, related) consistent.
 */
export const productCardSelect = {
  id: true,
  name: true,
  slug: true,
  price: true,
  comparePrice: true,
  images: true,
  stock: true,
  sold: true,
  isFeatured: true,
  createdAt: true,
  brand: { select: { name: true } },
  category: { select: { name: true, slug: true } },
  colors: {
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
    select: { name: true, hex: true },
  },
  variants: {
    where: { isActive: true },
    select: {
      value: true,
      size: { select: { label: true, sortOrder: true } },
    },
  },
  _count: { select: { reviews: true } },
} satisfies Prisma.ProductSelect

export type ProductCardRow = Prisma.ProductGetPayload<{
  select: typeof productCardSelect
}>

export function toProductCardData(p: ProductCardRow): ProductCardData {
  const sizeMap = new Map<string, number>()
  for (const v of p.variants) {
    const label = v.size?.label ?? v.value
    if (!label) continue
    const order = v.size?.sortOrder ?? 999
    const existing = sizeMap.get(label)
    if (existing === undefined || order < existing) {
      sizeMap.set(label, order)
    }
  }
  const sizes = Array.from(sizeMap.entries())
    .sort((a, b) => a[1] - b[1])
    .map(([label]) => label)

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: Number(p.price),
    comparePrice: p.comparePrice ? Number(p.comparePrice) : null,
    images: p.images,
    stock: p.stock,
    sold: p.sold,
    isFeatured: p.isFeatured,
    createdAt: p.createdAt,
    brand: p.brand,
    category: p.category,
    avgRating: 0,
    reviewCount: p._count.reviews,
    colors: p.colors,
    sizes,
    hasVariants: p.variants.length > 0,
  }
}

/**
 * Turns size labels like ["0-1Y", "1-2Y", ... "5-6Y"] into a friendly
 * age span like "0–6Y". Falls back to an empty string when unknown.
 */
export function formatAgeRange(sizes: string[] | undefined | null): string {
  if (!sizes || sizes.length === 0) return ''
  const numbers = sizes
    .map((s) => parseInt(s, 10))
    .filter((n) => Number.isFinite(n))
  if (numbers.length === 0) return sizes[0]
  const min = Math.min(...numbers)
  const max = Math.max(...numbers) + 1
  return `${min}–${max}Y`
}

/** Display helper: "0-1Y" → "0–1Y" */
export function formatSizeLabel(label: string): string {
  return label.replace(/-/g, '–')
}

// ─── Catalog filters ──────────────────────────────────────────────────────────

export const CATALOG_SORTS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest First' },
] as const

export type CatalogSort = (typeof CATALOG_SORTS)[number]['value']

export const PRICE_BUCKETS = [
  { value: 'under-1500', label: 'Under Rs. 1,500', min: 0, max: 1499 },
  { value: '1500-2500', label: 'Rs. 1,500 – 2,500', min: 1500, max: 2500 },
  { value: 'above-2500', label: 'Rs. 2,500+', min: 2500, max: undefined },
] as const

export interface CatalogFilters {
  q?: string
  category?: string
  age?: string[]
  size?: string[]
  color?: string[]
  occasion?: string[]
  price?: string
  minPrice?: number
  maxPrice?: number
  inStock?: boolean
  sort?: CatalogSort
  page?: number
  limit?: number
}

type RawSearchParams = Record<string, string | string[] | undefined>

function firstValue(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0]
  return value
}

function listValues(value: string | string[] | undefined): string[] {
  if (!value) return []
  const raw = Array.isArray(value) ? value : [value]
  return raw
    .flatMap((entry) => entry.split(','))
    .map((entry) => entry.trim())
    .filter(Boolean)
}

export function parseCatalogFilters(
  searchParams: RawSearchParams
): CatalogFilters {
  const sortRaw = firstValue(searchParams.sort)
  const sort = CATALOG_SORTS.some((s) => s.value === sortRaw)
    ? (sortRaw as CatalogSort)
    : 'featured'
  const pageRaw = Number(firstValue(searchParams.page) ?? '1')
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1
  const minPriceRaw = Number(firstValue(searchParams.minPrice))
  const maxPriceRaw = Number(firstValue(searchParams.maxPrice))

  return {
    q: firstValue(searchParams.q)?.trim() || undefined,
    category: firstValue(searchParams.category)?.trim() || undefined,
    age: listValues(searchParams.age),
    size: listValues(searchParams.size),
    color: listValues(searchParams.color),
    occasion: listValues(searchParams.occasion),
    price: firstValue(searchParams.price)?.trim() || undefined,
    minPrice:
      firstValue(searchParams.minPrice) !== undefined &&
      Number.isFinite(minPriceRaw)
        ? minPriceRaw
        : undefined,
    maxPrice:
      firstValue(searchParams.maxPrice) !== undefined &&
      Number.isFinite(maxPriceRaw)
        ? maxPriceRaw
        : undefined,
    inStock: firstValue(searchParams.inStock) === 'true',
    sort,
    page,
    limit: Math.min(
      Math.max(Number(firstValue(searchParams.limit) ?? '12') || 12, 1),
      48
    ),
  }
}

export interface CatalogResult {
  products: ProductCardData[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export async function queryProducts(
  filters: CatalogFilters,
  options: { categorySlug?: string } = {}
): Promise<CatalogResult> {
  const page = filters.page ?? 1
  const limit = filters.limit ?? 12
  const skip = (page - 1) * limit

  const settings = await db.storeSettings.findFirst({
    select: { outOfStockBehavior: true },
  })

  const and: Prisma.ProductWhereInput[] = [{ isActive: true }]

  if (settings?.outOfStockBehavior === 'hide' || filters.inStock) {
    and.push({ stock: { gt: 0 } })
  }

  if (filters.q) {
    const q = filters.q
    and.push({
      OR: [
        { name: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { sku: { contains: q, mode: 'insensitive' } },
      ],
    })
  }

  const categorySlug = filters.category ?? options.categorySlug
  if (categorySlug) {
    const categoryRecord = await db.category.findUnique({
      where: { slug: categorySlug },
      select: { id: true, children: { select: { id: true } } },
    })
    if (categoryRecord) {
      and.push({
        categoryId: {
          in: [
            categoryRecord.id,
            ...categoryRecord.children.map((child) => child.id),
          ],
        },
      })
    } else {
      return {
        products: [],
        meta: { total: 0, page, limit, totalPages: 1 },
      }
    }
  }

  if (filters.age && filters.age.length > 0) {
    and.push({
      variants: {
        some: {
          isActive: true,
          size: { ageGroup: { in: filters.age } },
        },
      },
    })
  }

  if (filters.size && filters.size.length > 0) {
    and.push({
      variants: {
        some: {
          isActive: true,
          OR: [
            { value: { in: filters.size } },
            { size: { label: { in: filters.size } } },
          ],
        },
      },
    })
  }

  if (filters.color && filters.color.length > 0) {
    and.push({
      colors: {
        some: {
          isActive: true,
          name: { in: filters.color, mode: 'insensitive' },
        },
      },
    })
  }

  if (filters.occasion && filters.occasion.length > 0) {
    and.push({
      occasions: {
        some: { occasion: { slug: { in: filters.occasion } } },
      },
    })
  }

  let minPrice = filters.minPrice
  let maxPrice = filters.maxPrice
  if (filters.price) {
    const bucket = PRICE_BUCKETS.find((b) => b.value === filters.price)
    if (bucket) {
      minPrice = bucket.min
      maxPrice = bucket.max
    }
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceFilter: Prisma.DecimalFilter = {}
    if (minPrice !== undefined) priceFilter.gte = minPrice
    if (maxPrice !== undefined) priceFilter.lte = maxPrice
    and.push({ price: priceFilter })
  }

  const where: Prisma.ProductWhereInput = { AND: and }

  let orderBy:
    | Prisma.ProductOrderByWithRelationInput
    | Prisma.ProductOrderByWithRelationInput[] = [
    { isFeatured: 'desc' },
    { createdAt: 'desc' },
  ]

  switch (filters.sort) {
    case 'price_asc':
      orderBy = { price: 'asc' }
      break
    case 'price_desc':
      orderBy = { price: 'desc' }
      break
    case 'newest':
      orderBy = { createdAt: 'desc' }
      break
    case 'featured':
    default:
      orderBy = [{ isFeatured: 'desc' }, { createdAt: 'desc' }]
      break
  }

  const [rows, total] = await Promise.all([
    db.product.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      select: productCardSelect,
    }),
    db.product.count({ where }),
  ])

  return {
    products: rows.map(toProductCardData),
    meta: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  }
}

// ─── Facets ───────────────────────────────────────────────────────────────────

export interface CatalogFacets {
  ages: { value: string; label: string }[]
  sizes: { label: string; ageGroup: string; sortOrder: number }[]
  colors: { name: string; hex: string }[]
  occasions: { slug: string; name: string }[]
}

export async function getCatalogFacets(): Promise<CatalogFacets> {
  const [sizeOptions, colors, occasions] = await Promise.all([
    db.sizeOption.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      select: { label: true, ageGroup: true, sortOrder: true },
    }),
    db.productColor.findMany({
      where: { isActive: true, product: { isActive: true } },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: { name: true, hex: true },
    }),
    db.occasion.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      select: { slug: true, name: true },
    }),
  ])

  const ageMap = new Map<string, string>()
  for (const option of sizeOptions) {
    if (!ageMap.has(option.ageGroup)) {
      ageMap.set(option.ageGroup, formatSizeLabel(option.ageGroup))
    }
  }

  const seenColors = new Set<string>()
  const uniqueColors: { name: string; hex: string }[] = []
  for (const color of colors) {
    const key = color.name.toLowerCase()
    if (seenColors.has(key)) continue
    seenColors.add(key)
    uniqueColors.push(color)
  }

  return {
    ages: Array.from(ageMap.entries()).map(([value, label]) => ({
      value,
      label,
    })),
    sizes: sizeOptions,
    colors: uniqueColors,
    occasions,
  }
}
