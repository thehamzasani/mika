// src/app/(shop)/search/page.tsx
import Link from 'next/link'
import { Search, Flower2 } from 'lucide-react'
import type { Metadata } from 'next'
import { brand } from '@/config/brand'
import { queryProducts } from '@/lib/catalog'
import { ProductGrid } from '@/components/product/ProductGrid'
import { SearchBar } from '@/components/shared/SearchBar'

interface SearchPageProps {
  searchParams: Record<string, string | string[] | undefined>
}

function getQuery(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value
  return raw?.trim() ?? ''
}

export async function generateMetadata({
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const q = getQuery(searchParams.q)
  return {
    title: q ? `Search: "${q}"` : 'Search Frocks',
    description: q
      ? `Search results for "${q}" on ${brand.name}`
      : `Search ${brand.name} for children's frocks and dresses.`,
    robots: { index: false },
  }
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const q = getQuery(searchParams.q)

  const results =
    q.length >= 2
      ? await queryProducts({ q, limit: 24, sort: 'featured' })
      : null

  const suggestions =
    !results || results.products.length === 0
      ? (await queryProducts({ limit: 8, sort: 'featured' })).products
      : []

  return (
    <>
      <section className="bg-blush-tint">
        <div className="mx-auto flex max-w-container flex-col gap-4 px-5 py-8 sm:px-6 md:py-10 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-rose-deep">
            <Search className="size-4" aria-hidden="true" />
            Search
          </div>
          <h1 className="font-display text-display-lg-mobile font-semibold text-plum sm:text-[40px] sm:leading-tight">
            {q ? (
              <>
                {results && results.products.length > 0
                  ? `${results.meta.total} ${
                      results.meta.total === 1 ? 'result' : 'results'
                    } for `
                  : 'No results for '}
                <span className="text-rose-deep">&ldquo;{q}&rdquo;</span>
              </>
            ) : (
              'Find her next favourite frock'
            )}
          </h1>
          <div className="max-w-xl">
            <SearchBar
              placeholder="Search tulle, linen, festive frocks..."
              className="w-full"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-container px-5 py-8 sm:px-6 sm:py-10 lg:px-8">
        {results && results.products.length > 0 && (
          <>
            <p className="mb-5 text-sm text-muted-foreground">
              Showing {results.products.length} of {results.meta.total}{' '}
              {results.meta.total === 1 ? 'frock' : 'frocks'} matching &ldquo;
              {q}&rdquo;
            </p>
            <ProductGrid products={results.products} />
          </>
        )}

        {q && results && results.products.length === 0 && (
          <div className="mb-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-outline-variant bg-white px-5 py-12 text-center">
            <span className="inline-flex size-14 items-center justify-center rounded-full bg-blush-tint text-plum">
              <Flower2 className="size-7" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-heading text-headline-md font-semibold text-plum">
              No frocks found for &ldquo;{q}&rdquo;
            </h2>
            <p className="mt-1.5 max-w-xs text-body-md text-muted-foreground">
              Try a different word like &ldquo;organza&rdquo;, &ldquo;linen&rdquo;
              or browse the full collection.
            </p>
            <Link
              href="/products"
              className="mt-5 inline-flex items-center justify-center rounded-full bg-blush px-5 py-2.5 text-label-lg text-plum transition-colors duration-150 hover:bg-rose-deep hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Browse all frocks
            </Link>
          </div>
        )}

        {!q && (
          <div className="mb-10 rounded-2xl border border-dashed border-outline-variant bg-white px-5 py-10 text-center">
            <p className="text-body-md text-muted-foreground">
              Type at least two letters to search the collection.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {['Organza', 'Linen', 'Velvet', 'Smocked'].map((term) => (
                <Link
                  key={term}
                  href={`/search?q=${encodeURIComponent(term)}`}
                  className="rounded-full border border-outline-variant bg-cream px-3.5 py-1.5 text-xs font-bold text-plum transition-colors hover:bg-blush-tint"
                >
                  {term}
                </Link>
              ))}
            </div>
          </div>
        )}

        {(!results || results.products.length === 0) &&
          suggestions.length > 0 && (
            <div>
              <h2 className="mb-5 font-heading text-headline-md font-semibold text-plum">
                {q ? 'You might like these' : 'Featured frocks'}
              </h2>
              <ProductGrid products={suggestions} />
            </div>
          )}
      </section>
    </>
  )
}
