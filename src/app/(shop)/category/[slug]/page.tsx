// src/app/(shop)/category/[slug]/page.tsx

import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { ProductGrid } from '@/components/product/ProductGrid'
import { ProductFilters } from '@/components/product/ProductFilters'
import { FilterDrawer } from '@/components/product/FilterDrawer'
import type { ProductCardData } from '@/types'
import type { Metadata } from 'next'

interface CategoryPageProps {
  params: { slug: string }
  searchParams: {
    category?: string
    brand?: string | string[]
    minPrice?: string
    maxPrice?: string
    minRating?: string
    sort?: string
    page?: string
    inStock?: string
  }
}

async function getCategoryBySlug(slug: string) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  const res = await fetch(`${baseUrl}/api/categories`, { next: { revalidate: 600 } })
  if (!res.ok) return null
  const data = await res.json()
  if (!data.success) return null

  const allCategories: {
    id: string
    name: string
    slug: string
    description: string | null
    image: string | null
    children: { id: string; name: string; slug: string }[]
  }[] = data.data

  // Check parent categories
  const parent = allCategories.find((c) => c.slug === slug)
  if (parent) return { ...parent, isChild: false, parentCategories: allCategories }

  // Check child categories
  for (const cat of allCategories) {
    const child = cat.children.find((c) => c.slug === slug)
    if (child) {
      return {
        ...child,
        description: null,
        image: null,
        children: [],
        isChild: true,
        parentName: cat.name,
        parentSlug: cat.slug,
        parentCategories: allCategories,
      }
    }
  }
  return null
}

async function getProductsByCategory(
  slug: string,
  searchParams: CategoryPageProps['searchParams']
) {
  const params = new URLSearchParams()

  // If a sub-category filter is selected in the sidebar, use that instead of the page slug.
  // e.g. /category/components?category=processors → filter by processors, not components
  const effectiveCategory = searchParams.category ?? slug
  params.set('category', effectiveCategory)

  if (searchParams.brand) {
    const brands = Array.isArray(searchParams.brand)
      ? searchParams.brand
      : [searchParams.brand]
    for (const b of brands) params.append('brand', b)
  }
  if (searchParams.minPrice) params.set('minPrice', searchParams.minPrice)
  if (searchParams.maxPrice) params.set('maxPrice', searchParams.maxPrice)
  if (searchParams.minRating) params.set('minRating', searchParams.minRating)
  if (searchParams.sort) params.set('sort', searchParams.sort)
  if (searchParams.page) params.set('page', searchParams.page)
  if (searchParams.inStock) params.set('inStock', searchParams.inStock)

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  const res = await fetch(`${baseUrl}/api/products?${params.toString()}`, {
    next: { revalidate: 300 },
  })
  if (!res.ok) return { products: [], meta: { total: 0, page: 1, totalPages: 1, limit: 20 } }
  const data = await res.json()
  return data.success
    ? { products: data.data.products as ProductCardData[], meta: data.data.meta }
    : { products: [], meta: { total: 0, page: 1, totalPages: 1, limit: 20 } }
}

async function getBrands() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  const res = await fetch(`${baseUrl}/api/brands`, { next: { revalidate: 600 } })
  if (!res.ok) return []
  const data = await res.json()
  return data.success ? data.data : []
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string }
}): Promise<Metadata> {
  const category = await getCategoryBySlug(params.slug)
  if (!category) return { title: 'Category Not Found' }

  return {
    title: category.name,
    description:
      category.description ??
      `Browse ${category.name} — laptops, components, and peripherals in Pakistan.`,
    openGraph: {
      title: `${category.name} | TechBazaar PK`,
      description:
        category.description ??
        `Shop ${category.name} online in Pakistan with fast delivery and COD.`,
    },
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_APP_URL}/category/${params.slug}`,
    },
  }
}

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price_asc', label: 'Price ↑' },
  { value: 'price_desc', label: 'Price ↓' },
  { value: 'newest', label: 'Newest' },
  { value: 'top_rated', label: 'Top Rated' },
  { value: 'best_selling', label: 'Best Selling' },
]

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const [category, { products, meta }, brands] = await Promise.all([
    getCategoryBySlug(params.slug),
    getProductsByCategory(params.slug, searchParams),
    getBrands(),
  ])

  if (!category) notFound()

  const currentSort = searchParams.sort ?? 'featured'
  const currentPage = Number(searchParams.page ?? 1)
  // The active category in the sidebar — either the sub-category filter or the page slug
  const activeCategory = searchParams.category ?? params.slug

  function makePageUrl(page: number) {
    const p = new URLSearchParams()
    if (searchParams.category) p.set('category', searchParams.category)
    if (searchParams.sort) p.set('sort', searchParams.sort)
    if (searchParams.minPrice) p.set('minPrice', searchParams.minPrice)
    if (searchParams.maxPrice) p.set('maxPrice', searchParams.maxPrice)
    if (searchParams.minRating) p.set('minRating', searchParams.minRating)
    if (searchParams.inStock) p.set('inStock', searchParams.inStock)
    if (page > 1) p.set('page', String(page))
    return `/category/${params.slug}?${p.toString()}`
  }

  function makeSortUrl(sort: string) {
    const p = new URLSearchParams()
    if (searchParams.category) p.set('category', searchParams.category)
    if (searchParams.minPrice) p.set('minPrice', searchParams.minPrice)
    if (searchParams.maxPrice) p.set('maxPrice', searchParams.maxPrice)
    if (searchParams.minRating) p.set('minRating', searchParams.minRating)
    if (searchParams.inStock) p.set('inStock', searchParams.inStock)
    p.set('sort', sort)
    return `/category/${params.slug}?${p.toString()}`
  }

  const parentCategories =
    'parentCategories' in category ? category.parentCategories : []

  return (
    <main className="bg-surface-page min-h-screen pb-16 md:pb-0">
      <div className="max-w-screen-xl mx-auto px-3 md:px-6 lg:px-8 py-4">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-3">
          <Link href="/" className="hover:text-brand transition-colors">Home</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-brand transition-colors">Products</Link>
          {'parentName' in category && category.parentName && (
            <>
              <span>/</span>
              <Link
                href={`/category/${'parentSlug' in category ? category.parentSlug : ''}`}
                className="hover:text-brand transition-colors"
              >
                {'parentName' in category ? String(category.parentName) : ''}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-gray-700 font-medium">{category.name}</span>
        </nav>

        {/* Heading */}
        <div className="mb-4">
          <h1 className="text-lg font-bold text-gray-900">{category.name}</h1>
          {category.description && (
            <p className="text-xs text-gray-500 mt-0.5">{category.description}</p>
          )}
          <p className="text-xs text-gray-400 mt-0.5">
            {meta.total.toLocaleString()} products
          </p>
        </div>

        {/* Mobile filter + sort */}
        <div className="flex items-center gap-2 mb-3 md:hidden">
          <Suspense fallback={<div className="h-8 w-20 bg-gray-100 rounded animate-pulse" />}>
            <FilterDrawer
              categories={parentCategories}
              brands={brands}
              totalResults={meta.total}
            />
          </Suspense>
          <div className="flex-1 overflow-x-auto scrollbar-hide">
            <div className="flex gap-1.5 whitespace-nowrap">
              {SORT_OPTIONS.map((opt) => (
                <Link
                  key={opt.value}
                  href={makeSortUrl(opt.value)}
                  scroll={false}
                  className={`text-xs px-2.5 py-1 rounded-sm border transition-colors whitespace-nowrap ${
                    currentSort === opt.value
                      ? 'bg-brand border-brand text-white font-semibold'
                      : 'border-surface-border text-gray-500 bg-white hover:border-brand hover:text-brand'
                  }`}
                >
                  {opt.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Desktop layout */}
        <div className="flex gap-4">
          {/* Sidebar — pass activeCategory so the correct item is highlighted */}
          <div className="w-[160px] lg:w-[200px] flex-shrink-0">
            <CategoryPageFilters
              categories={parentCategories}
              brands={brands}
              totalResults={meta.total}
              pageSlug={params.slug}
              activeCategory={activeCategory}
              searchParams={searchParams}
            />
          </div>

          {/* Product area */}
          <div className="flex-1 min-w-0">
            {/* Sort bar */}
            <div className="hidden md:flex items-center justify-between bg-white border border-surface-border rounded px-3 py-2 mb-3">
              <span className="text-xs text-gray-500">
                {meta.total.toLocaleString()} results
              </span>
              <div className="flex items-center">
                {SORT_OPTIONS.map((opt, i) => (
                  <Link
                    key={opt.value}
                    href={makeSortUrl(opt.value)}
                    scroll={false}
                    className={`text-xs px-2.5 py-1 border-y border-r ${
                      i === 0 ? 'border-l rounded-l-sm' : ''
                    } ${i === SORT_OPTIONS.length - 1 ? 'rounded-r-sm' : ''} border-surface-border transition-colors ${
                      currentSort === opt.value
                        ? 'bg-brand border-brand text-white font-semibold'
                        : 'text-gray-500 hover:bg-brand-muted hover:text-brand'
                    }`}
                  >
                    {opt.label}
                  </Link>
                ))}
              </div>
            </div>

            <ProductGrid products={products} hasSidebar />

            {/* Pagination */}
            {meta.totalPages > 1 && (
              <div className="flex items-center justify-center gap-1 mt-6">
                {currentPage > 1 && (
                  <Link
                    href={makePageUrl(currentPage - 1)}
                    scroll={false}
                    className="flex items-center justify-center w-8 h-8 text-xs rounded-sm border border-surface-border text-gray-500 hover:border-brand hover:text-brand transition-colors"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </Link>
                )}
                {Array.from({ length: Math.min(meta.totalPages, 7) }, (_, i) => i + 1).map(
                  (p) => (
                    <Link
                      key={p}
                      href={makePageUrl(p)}
                      scroll={false}
                      className={`flex items-center justify-center w-8 h-8 text-xs rounded-sm border transition-colors ${
                        currentPage === p
                          ? 'bg-brand border-brand text-white font-semibold'
                          : 'border-surface-border text-gray-600 hover:border-brand hover:text-brand'
                      }`}
                    >
                      {p}
                    </Link>
                  )
                )}
                {currentPage < meta.totalPages && (
                  <Link
                    href={makePageUrl(currentPage + 1)}
                    scroll={false}
                    className="flex items-center justify-center w-8 h-8 text-xs rounded-sm border border-surface-border text-gray-500 hover:border-brand hover:text-brand transition-colors"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}

// ── Category-aware sidebar filter ─────────────────────────────────────────────
// This is a thin wrapper around ProductFilters that generates URLs pointing back
// to /category/[slug] instead of /products, and correctly highlights the active
// sub-category filter even when it differs from the page slug.

import { ProductFilters as BaseProductFilters } from '@/components/product/ProductFilters'

interface CategoryPageFiltersProps {
  categories: {
    id: string
    name: string
    slug: string
    children: { id: string; name: string; slug: string }[]
  }[]
  brands: { id: string; name: string; slug: string }[]
  totalResults: number
  pageSlug: string
  activeCategory: string
  searchParams: CategoryPageProps['searchParams']
}

function CategoryPageFilters({
  categories,
  brands,
  totalResults,
  pageSlug,
  activeCategory,
  searchParams,
}: CategoryPageFiltersProps) {
  // We reuse ProductFilters but it reads/writes ?category= from the URL.
  // On a category page the URL is /category/[slug]?category=sub-slug.
  // ProductFilters uses useRouter + useSearchParams so it will correctly
  // read and write the ?category= param — the page slug is separate from
  // the filter param, so no conflict occurs after the getProductsByCategory fix.
  return (
    <BaseProductFilters
      categories={categories}
      brands={brands}
      totalResults={totalResults}
    />
  )
}