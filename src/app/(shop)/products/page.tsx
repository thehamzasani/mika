// src/app/(shop)/products/page.tsx

import { Suspense } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { ProductGrid } from '@/components/product/ProductGrid'
import { ProductFilters } from '@/components/product/ProductFilters'
import { FilterDrawer } from '@/components/product/FilterDrawer'
import type { ProductCardData } from '@/types'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'All Products',
  description:
    'Browse our full range of laptops, components, peripherals and computer accessories in Pakistan.',
}

interface SearchParams {
  q?: string
  category?: string
  brand?: string | string[]
  minPrice?: string
  maxPrice?: string
  minRating?: string
  sort?: string
  page?: string
  inStock?: string
}

async function getProducts(searchParams: SearchParams) {
  const params = new URLSearchParams()
  if (searchParams.q) params.set('q', searchParams.q)
  if (searchParams.category) params.set('category', searchParams.category)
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

  const [productsRes, categoriesRes] = await Promise.all([
    fetch(`${baseUrl}/api/products?${params.toString()}`, {
      next: { revalidate: 300 },
    }),
    fetch(`${baseUrl}/api/categories`, { next: { revalidate: 600 } }),
  ])

  const productsData = productsRes.ok ? await productsRes.json() : { success: false }
  const categoriesData = categoriesRes.ok ? await categoriesRes.json() : { success: false }

  return {
    products: (productsData.success ? productsData.data.products : []) as ProductCardData[],
    meta: productsData.success
      ? productsData.data.meta
      : { total: 0, page: 1, totalPages: 1, limit: 20 },
    categories: categoriesData.success ? categoriesData.data : [],
  }
}

async function getBrands() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  const res = await fetch(`${baseUrl}/api/brands`, { next: { revalidate: 600 } })
  if (!res.ok) return []
  const data = await res.json()
  return data.success ? data.data : []
}

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price_asc', label: 'Price ↑' },
  { value: 'price_desc', label: 'Price ↓' },
  { value: 'newest', label: 'Newest' },
  { value: 'top_rated', label: 'Top Rated' },
  { value: 'best_selling', label: 'Best Selling' },
]

interface ProductsPageProps {
  searchParams: SearchParams
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const [{ products, meta, categories }, brands] = await Promise.all([
    getProducts(searchParams),
    getBrands(),
  ])

  const currentSort = searchParams.sort ?? 'featured'
  const currentPage = Number(searchParams.page ?? 1)

  return (
    <main className="bg-surface-page min-h-screen pb-16 md:pb-0">
      <div className="max-w-screen-xl mx-auto px-3 md:px-6 lg:px-8 py-4">

        {/* Page heading */}
        <div className="mb-4">
          <h1 className="text-lg font-bold text-gray-900">
            {searchParams.q
              ? `Search results for "${searchParams.q}"`
              : searchParams.category
              ? 'Products'
              : 'All Products'}
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">
            {meta.total.toLocaleString()} products found
          </p>
        </div>

        {/* ── MOBILE: filter trigger + sort bar ── */}
        <div className="flex items-center gap-2 mb-3 md:hidden">
          <Suspense fallback={<div className="h-8 w-20 bg-gray-100 rounded animate-pulse" />}>
            <FilterDrawer
              categories={categories}
              brands={brands}
              totalResults={meta.total}
            />
          </Suspense>

          {/* Mobile sort */}
          <div className="flex-1 overflow-x-auto scrollbar-hide">
            <div className="flex gap-1.5 whitespace-nowrap">
              {SORT_OPTIONS.map((opt) => (
                <SortLink
                  key={opt.value}
                  value={opt.value}
                  label={opt.label}
                  currentSort={currentSort}
                  searchParams={searchParams}
                />
              ))}
            </div>
          </div>
        </div>

        {/* ── DESKTOP layout: sidebar + product area ── */}
        <div className="flex gap-4">
          {/* Sidebar — desktop only */}
          <Suspense fallback={<div className="w-[200px] flex-shrink-0 hidden md:block" />}>
            <div className="w-[160px] lg:w-[200px] flex-shrink-0">
              <ProductFilters
                categories={categories}
                brands={brands}
                totalResults={meta.total}
              />
            </div>
          </Suspense>

          {/* Product area */}
          <div className="flex-1 min-w-0">
            {/* Sort bar — desktop only */}
            <div className="hidden md:flex items-center justify-between bg-white border border-surface-border rounded px-3 py-2 mb-3">
              <span className="text-xs text-gray-500">
                {meta.total.toLocaleString()} results
              </span>
              <div className="flex items-center gap-0">
                {SORT_OPTIONS.map((opt, i) => (
                  <SortLink
                    key={opt.value}
                    value={opt.value}
                    label={opt.label}
                    currentSort={currentSort}
                    searchParams={searchParams}
                    className={`text-xs px-2.5 py-1 border-y border-r ${
                      i === 0 ? 'border-l rounded-l-sm' : ''
                    } ${i === SORT_OPTIONS.length - 1 ? 'rounded-r-sm' : ''} border-surface-border`}
                  />
                ))}
              </div>
            </div>

            {/* Product grid */}
            <ProductGrid products={products} hasSidebar />

            {/* Pagination */}
            {meta.totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={meta.totalPages}
                searchParams={searchParams}
              />
            )}
          </div>
        </div>
      </div>
    </main>
  )
}

// ── Sort link helper ──────────────────────────────────────────────────────────

function SortLink({
  value,
  label,
  currentSort,
  searchParams,
  className = '',
}: {
  value: string
  label: string
  currentSort: string
  searchParams: SearchParams
  className?: string
}) {
  const params = new URLSearchParams()
  if (searchParams.q) params.set('q', searchParams.q)
  if (searchParams.category) params.set('category', searchParams.category)
  if (searchParams.minPrice) params.set('minPrice', searchParams.minPrice)
  if (searchParams.maxPrice) params.set('maxPrice', searchParams.maxPrice)
  if (searchParams.minRating) params.set('minRating', searchParams.minRating)
  if (searchParams.inStock) params.set('inStock', searchParams.inStock)
  params.set('sort', value)

  const isActive = currentSort === value

  return (
    <Link
      href={`/products?${params.toString()}`}
      scroll={false}
      className={`${className} text-xs px-2.5 py-1 transition-colors whitespace-nowrap ${
        isActive
          ? 'bg-brand text-white font-semibold'
          : 'text-gray-500 hover:bg-brand-muted hover:text-brand'
      }`}
    >
      {label}
    </Link>
  )
}

// ── Pagination ────────────────────────────────────────────────────────────────

function Pagination({
  currentPage,
  totalPages,
  searchParams,
}: {
  currentPage: number
  totalPages: number
  searchParams: SearchParams
}) {
  function makePageUrl(page: number) {
    const params = new URLSearchParams()
    if (searchParams.q) params.set('q', searchParams.q)
    if (searchParams.category) params.set('category', searchParams.category)
    if (searchParams.sort) params.set('sort', searchParams.sort)
    if (searchParams.minPrice) params.set('minPrice', searchParams.minPrice)
    if (searchParams.maxPrice) params.set('maxPrice', searchParams.maxPrice)
    if (searchParams.minRating) params.set('minRating', searchParams.minRating)
    if (searchParams.inStock) params.set('inStock', searchParams.inStock)
    if (page > 1) params.set('page', String(page))
    return `/products?${params.toString()}`
  }

  // Build page numbers to show (max 7 visible)
  const pages: (number | '...')[] = []
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i)
  } else {
    pages.push(1)
    if (currentPage > 3) pages.push('...')
    for (
      let i = Math.max(2, currentPage - 1);
      i <= Math.min(totalPages - 1, currentPage + 1);
      i++
    ) {
      pages.push(i)
    }
    if (currentPage < totalPages - 2) pages.push('...')
    pages.push(totalPages)
  }

  const btnBase =
    'flex items-center justify-center w-8 h-8 text-xs rounded-sm border transition-colors'

  return (
    <div className="flex items-center justify-center gap-1 mt-6">
      {currentPage > 1 && (
        <Link
          href={makePageUrl(currentPage - 1)}
          scroll={false}
          className={`${btnBase} border-surface-border text-gray-500 hover:border-brand hover:text-brand`}
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </Link>
      )}

      {pages.map((p, i) =>
        p === '...' ? (
          <span key={`ellipsis-${i}`} className="w-8 text-center text-xs text-gray-400">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={makePageUrl(p)}
            scroll={false}
            className={`${btnBase} ${
              currentPage === p
                ? 'bg-brand border-brand text-white font-semibold'
                : 'border-surface-border text-gray-600 hover:border-brand hover:text-brand'
            }`}
          >
            {p}
          </Link>
        )
      )}

      {currentPage < totalPages && (
        <Link
          href={makePageUrl(currentPage + 1)}
          scroll={false}
          className={`${btnBase} border-surface-border text-gray-500 hover:border-brand hover:text-brand`}
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      )}
    </div>
  )
}