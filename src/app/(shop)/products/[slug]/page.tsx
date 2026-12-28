// src/app/(shop)/products/[slug]/page.tsx

import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { db } from '@/lib/db'
import { getProductImage } from '@/lib/utils'
import { ProductImageGallery } from '@/components/product/ProductImageGallery'
import { ProductInfo } from '@/components/product/ProductInfo'
import { ReviewSection } from '@/components/product/ReviewSection'
import { ProductCard } from '@/components/product/ProductCard'
import type { ProductCardData } from '@/types'

interface ProductPageProps {
  params: { slug: string }
}

async function getProduct(slug: string) {
  const product = await db.product.findUnique({
    where: { slug, isActive: true },
    include: {
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
          parentId: true,
          parent: { select: { id: true, name: true, slug: true } },
        },
      },
      brand: {
        select: { id: true, name: true, slug: true, logo: true },
      },
      variants: {
        where: { isActive: true },
        orderBy: [{ name: 'asc' }, { value: 'asc' }],
      },
      reviews: {
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          user: { select: { id: true, name: true, image: true } },
        },
      },
      _count: { select: { reviews: true } },
    },
  })

  if (!product) return null

  const ratingAgg = await db.review.aggregate({
    where: { productId: product.id },
    _avg: { rating: true },
    _count: { rating: true },
  })

  const avgRating = ratingAgg._avg.rating
    ? Math.round(ratingAgg._avg.rating * 10) / 10
    : 0

  return {
    ...product,
    price: Number(product.price),
    comparePrice: product.comparePrice ? Number(product.comparePrice) : null,
    variants: product.variants.map((v) => ({
      ...v,
      priceModifier: Number(v.priceModifier),
    })),
    reviews: product.reviews.map((r) => ({
      ...r,
      user: {
        ...r.user,
        initial: r.user.name?.[0]?.toUpperCase() ?? '?',
      },
    })),
    avgRating,
    reviewCount: product._count.reviews,
  }
}

async function getRelatedProducts(
  categoryId: string,
  excludeId: string
): Promise<ProductCardData[]> {
  const raw = await db.product.findMany({
    where: {
      categoryId,
      id: { not: excludeId },
      isActive: true,
      stock: { gt: 0 },
    },
    take: 4,
    orderBy: { sold: 'desc' },
    select: {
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
      _count: { select: { reviews: true } },
      reviews: { select: { rating: true } },
    },
  })

  return raw.map((p) => {
    const avgRating =
      p.reviews.length > 0
        ? p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length
        : 0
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
      reviewCount: p._count.reviews,
      avgRating: Math.round(avgRating * 10) / 10,
    }
  })
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const product = await db.product.findUnique({
    where: { slug: params.slug, isActive: true },
    select: {
      name: true,
      description: true,
      images: true,
      brand: { select: { name: true } },
    },
  })

  if (!product) return { title: 'Product Not Found' }

  const description =
    product.description.slice(0, 160) +
    (product.description.length > 160 ? '...' : '')
  const ogImage = getProductImage(product.images)

  return {
    title: product.name,
    description,
    openGraph: {
      title: `${product.name} | TechBazaar PK`,
      description,
      images: [{ url: ogImage, width: 800, height: 800, alt: product.name }],
    },
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_APP_URL}/products/${params.slug}`,
    },
  }
}

export async function generateStaticParams() {
  const products = await db.product.findMany({
    where: { isActive: true },
    orderBy: { sold: 'desc' },
    take: 50,
    select: { slug: true },
  })
  return products.map((p) => ({ slug: p.slug }))
}

export default async function ProductPage({ params }: ProductPageProps) {
  const [product, deliverySettings] = await Promise.all([
    getProduct(params.slug),
    db.deliverySettings.findFirst({
      select: { freeThreshold: true, defaultDaysMin: true, defaultDaysMax: true },
    }),
  ])

  if (!product) notFound()

  const relatedProducts = await getRelatedProducts(
    product.category.id,
    product.id
  )

  const freeThreshold = deliverySettings
    ? Number(deliverySettings.freeThreshold)
    : 5000
  const daysMin = deliverySettings?.defaultDaysMin ?? 3
  const daysMax = deliverySettings?.defaultDaysMax ?? 7

  return (
    <main className="bg-surface-page min-h-screen pb-16 md:pb-0">
      <div className="max-w-screen-xl mx-auto px-3 md:px-6 lg:px-8 py-4">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-4">
          <Link href="/" className="hover:text-brand transition-colors">
            Home
          </Link>
          <span>/</span>
          {product.category.parent && (
            <>
              <Link
                href={`/category/${product.category.parent.slug}`}
                className="hover:text-brand transition-colors"
              >
                {product.category.parent.name}
              </Link>
              <span>/</span>
            </>
          )}
          <Link
            href={`/category/${product.category.slug}`}
            className="hover:text-brand transition-colors"
          >
            {product.category.name}
          </Link>
          <span>/</span>
          <span className="text-gray-700 font-medium line-clamp-1">
            {product.name}
          </span>
        </nav>

        {/* ── Main product section ── */}
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
          {/* Image gallery — 60% on desktop */}
          <div className="w-full lg:w-[58%]">
            <ProductImageGallery
              images={product.images}
              productName={product.name}
            />
          </div>

          {/* Product info — 40% on desktop */}
          <div className="w-full lg:w-[42%]">
            <ProductInfo
              product={{
                id: product.id,
                name: product.name,
                slug: product.slug,
                sku: product.sku,
                price: product.price,
                comparePrice: product.comparePrice,
                stock: product.stock,
                images: product.images,
                specs: product.specs,
                brand: product.brand
                  ? { id: product.brand.id, name: product.brand.name, slug: product.brand.slug }
                  : null,
                variants: product.variants,
                avgRating: product.avgRating,
                reviewCount: product.reviewCount,
              }}
              freeThreshold={freeThreshold}
              daysMin={daysMin}
              daysMax={daysMax}
            />
          </div>
        </div>

        {/* ── Reviews ── */}
        <div id="reviews" className="mt-6 lg:mt-8">
          <ReviewSection
            productId={product.id}
            avgRating={product.avgRating}
            reviewCount={product.reviewCount}
            initialReviews={product.reviews.map((r) => ({
              id: r.id,
              rating: r.rating,
              title: r.title,
              body: r.body,
              isVerified: r.isVerified,
              createdAt: r.createdAt,
              user: {
                id: r.user.id,
                name: r.user.name ?? 'Anonymous',
                image: r.user.image,
                initial: r.user.initial,
              },
            }))}
          />
        </div>

        {/* ── Related Products ── */}
        {relatedProducts.length > 0 && (
          <div className="mt-6 lg:mt-8">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-gray-900 pl-2.5 border-l-[3px] border-brand">
                Related Products
              </h2>
              <Link
                href={`/category/${product.category.slug}`}
                className="text-xs font-semibold text-brand hover:text-brand-dark"
              >
                View all
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}