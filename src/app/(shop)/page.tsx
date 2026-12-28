// src/app/(shop)/page.tsx
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { db } from '@/lib/db'
import { HeroBanner }      from '@/components/shared/HeroBanner'
import { CategoryCircles } from '@/components/shared/CategoryCircles'
import { FlashDeals }      from '@/components/shared/FlashDeals'
import { BrandLogos }      from '@/components/shared/BrandLogos'
import { ProductGrid }     from '@/components/product/ProductGrid'
import type { ProductCardData } from '@/types'

export const revalidate = 600

// ─── Data fetchers ────────────────────────────────────────────────────────────
async function getFeaturedProducts(): Promise<ProductCardData[]> {
  const products = await db.product.findMany({
    where:   { isActive: true, isFeatured: true, stock: { gt: 0 } },
    orderBy: { sold: 'desc' },
    take:    8,
    select: {
      id:          true,
      name:        true,
      slug:        true,
      price:       true,
      comparePrice: true,
      images:      true,
      stock:       true,
      sold:        true,
      isFeatured:  true,
      createdAt:   true,
      brand:       { select: { name: true, slug: true } },
      category:    { select: { name: true, slug: true } },
      _count:      { select: { reviews: true } },
    },
  })

  return products.map((p) => ({
    ...p,
    price:        Number(p.price),
    comparePrice: p.comparePrice ? Number(p.comparePrice) : null,
    avgRating:    0,
    reviewCount:  p._count.reviews,
  }))
}

async function getBestSellers(): Promise<ProductCardData[]> {
  const products = await db.product.findMany({
    where:   { isActive: true, sold: { gt: 0 }, stock: { gt: 0 } },
    orderBy: { sold: 'desc' },
    take:    5,
    select: {
      id:          true,
      name:        true,
      slug:        true,
      price:       true,
      comparePrice: true,
      images:      true,
      stock:       true,
      sold:        true,
      isFeatured:  true,
      createdAt:   true,
      brand:       { select: { name: true, slug: true } },
      category:    { select: { name: true, slug: true } },
      _count:      { select: { reviews: true } },
    },
  })

  return products.map((p) => ({
    ...p,
    price:        Number(p.price),
    comparePrice: p.comparePrice ? Number(p.comparePrice) : null,
    avgRating:    0,
    reviewCount:  p._count.reviews,
  }))
}

async function getDealsProducts(): Promise<ProductCardData[]> {
  const products = await db.product.findMany({
    where: {
      isActive:     true,
      stock:        { gt: 0 },
      comparePrice: { not: null },
    },
    orderBy: { sold: 'desc' },
    take:    5,
    select: {
      id:          true,
      name:        true,
      slug:        true,
      price:       true,
      comparePrice: true,
      images:      true,
      stock:       true,
      sold:        true,
      isFeatured:  true,
      createdAt:   true,
      brand:       { select: { name: true, slug: true } },
      category:    { select: { name: true, slug: true } },
      _count:      { select: { reviews: true } },
    },
  })

  return products.map((p) => ({
    ...p,
    price:        Number(p.price),
    comparePrice: p.comparePrice ? Number(p.comparePrice) : null,
    avgRating:    0,
    reviewCount:  p._count.reviews,
  }))
}

// ─── Section title component ──────────────────────────────────────────────────
function SectionTitle({
  title,
  href,
  linkText = 'View all',
}: {
  title:    string
  href:     string
  linkText?: string
}) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-base font-bold text-gray-900 pl-2.5 border-l-[3px] border-brand">
        {title}
      </h2>
      <Link
        href={href}
        className="text-xs font-semibold text-brand flex items-center gap-1 hover:text-brand-dark transition-colors"
      >
        {linkText} <ArrowRight className="w-3 h-3" />
      </Link>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default async function HomePage() {
  const [featured, bestSellers, deals] = await Promise.all([
    getFeaturedProducts(),
    getBestSellers(),
    getDealsProducts(),
  ])

  return (
    <main className="bg-surface-page min-h-screen pb-16 md:pb-0">
      <div className="max-w-screen-xl mx-auto px-4 md:px-6 lg:px-8 space-y-6 py-4">

        {/* Hero Banner */}
        <HeroBanner />

        {/* Shop by Category */}
        <section>
          <SectionTitle
            title="Shop by Category"
            href="/products"
            linkText="All categories"
          />
          <CategoryCircles />
        </section>

        {/* Flash Deals */}
        {deals.length > 0 && (
          <FlashDeals deals={deals} />
        )}

        {/* Featured Products */}
        {featured.length > 0 && (
          <section>
            <SectionTitle
              title="Featured Products"
              href="/products?sort=featured"
            />
            <ProductGrid products={featured} />
          </section>
        )}

        {/* Best Sellers */}
        {bestSellers.length > 0 && (
          <section>
            <SectionTitle
              title="Best Sellers"
              href="/products?sort=sold"
            />
            {/* <ProductGrid products={bestSellers} /> */}
            <ProductGrid products={bestSellers} cols="5" />
          </section>
        )}

        {/* Brand Logos */}
        <section>
          <SectionTitle
            title="Top Brands"
            href="/products"
            linkText="All brands"
          />
          <BrandLogos />
        </section>
      </div>
    </main>
  )
}