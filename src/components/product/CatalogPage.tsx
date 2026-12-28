// src/components/product/CatalogPage.tsx
import Link from 'next/link'
import { Suspense } from 'react'
import { ProductGrid } from './ProductGrid'
import { CatalogFilters } from './CatalogFilters'
import { Pagination } from '@/components/shared/Pagination'
import { WavyDivider } from '@/components/shared/WavyDivider'
import type { CatalogFacets } from '@/lib/catalog'
import type { ProductCardData } from '@/types'

interface Crumb {
  label: string
  href?: string
}

interface CatalogPageProps {
  title: string
  description?: string
  crumbs: Crumb[]
  products: ProductCardData[]
  meta: { total: number; page: number; limit: number; totalPages: number }
  facets: CatalogFacets
  pageCategorySlug?: string
}

/**
 * Shared catalog surface used by /products and /category/[slug].
 * Matches the blush hero + pill filter layout from the Mika design.
 */
export function CatalogPage({
  title,
  description,
  crumbs,
  products,
  meta,
  facets,
  pageCategorySlug,
}: CatalogPageProps) {
  return (
    <>
      {/* Hero band */}
      <section className="bg-blush-tint">
        <div className="mx-auto flex max-w-container flex-col gap-3 px-5 pb-7 pt-6 sm:px-6 md:pb-10 md:pt-10 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-plum/65">
            {crumbs.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`} className="inline-flex items-center gap-1.5">
                {index > 0 && <span aria-hidden="true">/</span>}
                {crumb.href ? (
                  <Link
                    href={crumb.href}
                    className="rounded-sm transition-colors hover:text-plum hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-plum" aria-current="page">
                    {crumb.label}
                  </span>
                )}
              </span>
            ))}
          </nav>

          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h1 className="font-display text-display-lg-mobile font-semibold text-plum text-balance sm:text-[40px] sm:leading-tight">
              {title}
            </h1>
            <span className="text-xs font-bold tabular-nums text-plum/65 sm:text-sm">
              {meta.total} {meta.total === 1 ? 'style' : 'styles'}
            </span>
          </div>

          {description && (
            <p className="max-w-2xl text-pretty text-sm text-plum/80 sm:text-body-md">
              {description}
            </p>
          )}
        </div>
        <WavyDivider tone="cream" />
      </section>

      {/* Filters */}
      <section className="mx-auto max-w-container px-5 pb-14 pt-5 sm:px-6 sm:pt-7 lg:px-8">
        <div className="mb-6">
          <Suspense
            fallback={<div className="h-10 w-full animate-pulse rounded-full bg-white/70" />}
          >
            <CatalogFilters
              facets={facets}
              totalResults={meta.total}
              pageCategorySlug={pageCategorySlug}
            />
          </Suspense>
        </div>

        <ProductGrid products={products} />

        <Suspense fallback={null}>
          <Pagination
            currentPage={meta.page}
            totalPages={meta.totalPages}
          />
        </Suspense>

        {meta.total > 0 && (
          <div className="mt-10 flex flex-col items-center gap-2 border-t border-outline-variant/60 pt-8 text-center">
            <p className="text-sm text-muted-foreground">
              Not sure which size to pick? Every frock page has fabric notes and
              a size chart where available.
            </p>
            <Link
              href="/products?sort=newest"
              className="text-sm font-bold text-rose-deep underline underline-offset-4 transition-colors hover:text-plum"
            >
              Browse newest arrivals
            </Link>
          </div>
        )}
      </section>
    </>
  )
}
