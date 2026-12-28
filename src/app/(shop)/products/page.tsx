// src/app/(shop)/products/page.tsx
import type { Metadata } from 'next'
import {
  getCatalogFacets,
  parseCatalogFilters,
  queryProducts,
} from '@/lib/catalog'
import { CatalogPage } from '@/components/product/CatalogPage'
import { WavyDivider } from '@/components/shared/WavyDivider'

export const metadata: Metadata = {
  title: "Girls' Frocks & Dresses",
  description:
    "Browse girls' frocks, party dresses and everyday wear at Mika. Breathable fabrics, sizes 0–12Y and Cash on Delivery across Pakistan.",
}

interface ProductsPageProps {
  searchParams: Record<string, string | string[] | undefined>
}

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const filters = parseCatalogFilters(searchParams)
  const [{ products, meta }, facets] = await Promise.all([
    queryProducts(filters),
    getCatalogFacets(),
  ])

  return (
    <>
      <CatalogPage
        title="Girls' Frocks"
        description="Breathable cottons, hand-smocked bodices and twirl-ready tulle for every celebration."
        crumbs={[
          { label: 'Home', href: '/' },
          { label: "Girls' Frocks" },
        ]}
        products={products}
        meta={meta}
        facets={facets}
      />
      <div className="bg-cream">
        <WavyDivider tone="blush" />
      </div>
    </>
  )
}
