// src/app/(shop)/search/page.tsx
import Link from 'next/link'
import { Search } from 'lucide-react'
import { ProductGrid } from '@/components/product/ProductGrid'
import type { ProductCardData } from '@/types'
import type { Metadata } from 'next'

interface SearchPageProps {
  searchParams: { q?: string }
}

export async function generateMetadata({
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const q = searchParams.q ?? ''
  return {
    title: q ? `Search: "${q}"` : 'Search Products',
    description: q
      ? `Search results for "${q}" on TechBazaar PK`
      : 'Search our full range of computer products in Pakistan.',
    robots: { index: false },
  }
}

async function searchProducts(q: string): Promise<ProductCardData[]> {
  if (!q || q.trim().length < 2) return []
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  try {
    const res = await fetch(
      `${baseUrl}/api/search?q=${encodeURIComponent(q)}`,
      { cache: 'no-store' }
    )
    if (!res.ok) return []
    const data = await res.json()
    if (!data.success) return []
    return data.data.map(
      (item: {
        id: string
        name: string
        slug: string
        price: number
        image: string
        category: { name: string; slug: string }
      }): ProductCardData => ({
        id: item.id,
        name: item.name,
        slug: item.slug,
        price: item.price,
        comparePrice: null,
        images: [item.image],
        stock: 1,
        sold: 0,
        isFeatured: false,
        createdAt: new Date(),
        brand: null,
        category: item.category,
        reviewCount: 0,
        avgRating: 0,
      })
    )
  } catch {
    return []
  }
}

async function getFeaturedProducts(): Promise<ProductCardData[]> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  try {
    const res = await fetch(
      `${baseUrl}/api/products?sort=featured&limit=8`,
      { next: { revalidate: 300 } }
    )
    if (!res.ok) return []
    const data = await res.json()
    return data.success ? data.data.products : []
  } catch {
    return []
  }
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const q = searchParams.q?.trim() ?? ''

  // Fix: fetch results first, then conditionally fetch suggestions
  const results = await searchProducts(q)
  const suggestions = results.length === 0 && q ? await getFeaturedProducts() : []

  return (
    <main className="bg-surface-page min-h-screen pb-16 md:pb-0">
      <div className="max-w-screen-xl mx-auto px-3 md:px-6 lg:px-8 py-4">
        {/* Search header */}
        <div className="mb-4">
          {q ? (
            <>
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-brand" />
                <h1 className="text-lg font-bold text-gray-900">
                  {results.length > 0
                    ? `${results.length} results for`
                    : 'No results for'}{' '}
                  <span className="text-brand">&quot;{q}&quot;</span>
                </h1>
              </div>
              {results.length > 0 && (
                <p className="text-xs text-gray-400 mt-0.5 ml-6">
                  Showing {results.length} product{results.length !== 1 ? 's' : ''}
                </p>
              )}
            </>
          ) : (
            <h1 className="text-lg font-bold text-gray-900">Search Products</h1>
          )}
        </div>

        {/* Results */}
        {q && results.length > 0 && (
          <ProductGrid products={results} />
        )}

        {/* No results state */}
        {q && results.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center mb-8">
            <div className="w-14 h-14 bg-brand-muted rounded-full flex items-center justify-center mb-3">
              <Search className="w-7 h-7 text-brand" />
            </div>
            <p className="text-sm font-semibold text-gray-700 mb-1">
              No products found for &quot;{q}&quot;
            </p>
            <p className="text-xs text-gray-400 mb-4 max-w-xs">
              Try different keywords or browse our categories below.
            </p>
            <div className="flex gap-2">
              <Link
                href="/products"
                className="text-xs font-semibold text-brand border border-brand px-3 py-1.5 rounded-sm hover:bg-brand-muted transition-colors"
              >
                Browse All Products
              </Link>
            </div>
          </div>
        )}

        {/* Suggestions when no results */}
        {q && results.length === 0 && suggestions.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-gray-900 pl-2.5 border-l-[3px] border-brand">
                Featured Products
              </h2>
            </div>
            <ProductGrid products={suggestions} />
          </div>
        )}

        {/* No query state */}
        {!q && (
          <div className="text-center py-16">
            <Search className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-sm text-gray-500 mb-4">
              Enter a search term to find products
            </p>
            <Link
              href="/products"
              className="text-xs font-semibold text-brand hover:text-brand-dark underline underline-offset-2"
            >
              Browse all products →
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}