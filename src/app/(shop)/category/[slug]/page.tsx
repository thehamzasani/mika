// src/app/(shop)/category/[slug]/page.tsx
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { db } from '@/lib/db'
import { brand } from '@/config/brand'
import {
  getCatalogFacets,
  parseCatalogFilters,
  queryProducts,
} from '@/lib/catalog'
import { CatalogPage } from '@/components/product/CatalogPage'
import { WavyDivider } from '@/components/shared/WavyDivider'

interface CategoryPageProps {
  params: { slug: string }
  searchParams: Record<string, string | string[] | undefined>
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string }
}): Promise<Metadata> {
  const category = await db.category.findUnique({
    where: { slug: params.slug, isActive: true },
    select: { name: true, description: true },
  })
  if (!category) return { title: 'Category Not Found' }

  return {
    title: category.name,
    description:
      category.description ??
      `Shop ${category.name} at ${brand.name} — delivered across Pakistan.`,
    openGraph: {
      title: `${category.name} | ${brand.name}`,
      description:
        category.description ??
        `Shop ${category.name} online in Pakistan with fast delivery and COD.`,
    },
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_APP_URL}/category/${params.slug}`,
    },
  }
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const category = await db.category.findUnique({
    where: { slug: params.slug, isActive: true },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      parent: { select: { id: true, name: true, slug: true } },
    },
  })

  if (!category) notFound()

  const filters = parseCatalogFilters(searchParams)
  const [{ products, meta }, facets] = await Promise.all([
    queryProducts(filters, { categorySlug: category.slug }),
    getCatalogFacets(),
  ])

  const crumbs = [
    { label: 'Home', href: '/' },
    { label: "Girls' Frocks", href: '/products' },
    ...(category.parent
      ? [{ label: category.parent.name, href: `/category/${category.parent.slug}` }]
      : []),
    { label: category.name },
  ]

  return (
    <>
      <CatalogPage
        title={category.name}
        description={
          category.description ??
          `Explore ${category.name} at ${brand.name} — made for little twirls.`
        }
        crumbs={crumbs}
        products={products}
        meta={meta}
        facets={facets}
        pageCategorySlug={category.slug}
      />
      <div className="bg-cream">
        <WavyDivider tone="blush" />
      </div>
    </>
  )
}
