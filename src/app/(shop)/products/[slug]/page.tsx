// src/app/(shop)/products/[slug]/page.tsx
import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { db } from '@/lib/db'
import { getProductImage } from '@/lib/utils'
import { brand } from '@/config/brand'
import { productCardSelect, toProductCardData } from '@/lib/catalog'
import type {
  ProductCardData,
  ProductDetailData,
  StorefrontSizeChartRow,
  StorefrontSize,
} from '@/types'
import { ProductDetailClient } from '@/components/product/ProductDetailClient'
import { ProductGrid } from '@/components/product/ProductGrid'
import { ReviewSection } from '@/components/product/ReviewSection'
import { SectionHeading } from '@/components/shared/SectionHeading'
import { WavyDivider } from '@/components/shared/WavyDivider'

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
          parent: { select: { id: true, name: true, slug: true } },
        },
      },
      colors: {
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
        select: { id: true, name: true, hex: true, images: true, sortOrder: true },
      },
      variants: {
        where: { isActive: true },
        orderBy: [{ name: 'asc' }, { value: 'asc' }],
        select: {
          id: true,
          colorId: true,
          sizeId: true,
          name: true,
          value: true,
          priceModifier: true,
          stock: true,
          sku: true,
          size: {
            select: { id: true, label: true, ageGroup: true, sortOrder: true },
          },
        },
      },
      sizeChart: {
        select: {
          id: true,
          sizeId: true,
          chest: true,
          length: true,
          unit: true,
          size: { select: { label: true, sortOrder: true } },
        },
      },
      occasions: {
        select: {
          occasion: { select: { id: true, name: true, slug: true } },
        },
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

  const ratingAgg =
    product._count.reviews > 0
      ? await db.review.aggregate({
          where: { productId: product.id },
          _avg: { rating: true },
        })
      : null

  const avgRating = ratingAgg?._avg.rating
    ? Math.round(ratingAgg._avg.rating * 10) / 10
    : 0

  // Unique ordered sizes that this frock is actually sold in
  const sizeMap = new Map<string, StorefrontSize>()
  for (const variant of product.variants) {
    if (variant.size && !sizeMap.has(variant.size.id)) {
      sizeMap.set(variant.size.id, {
        id: variant.size.id,
        label: variant.size.label,
        ageGroup: variant.size.ageGroup,
        sortOrder: variant.size.sortOrder,
      })
    }
  }
  const sizes = Array.from(sizeMap.values()).sort(
    (a, b) => a.sortOrder - b.sortOrder
  )

  const data: ProductDetailData = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    fabric: product.fabric,
    careInstructions: product.careInstructions,
    sku: product.sku,
    price: Number(product.price),
    comparePrice: product.comparePrice ? Number(product.comparePrice) : null,
    stock: product.stock,
    images: product.images,
    avgRating,
    reviewCount: product._count.reviews,
    category: product.category,
    colors: product.colors,
    sizes,
    variants: product.variants.map((v) => ({
      id: v.id,
      colorId: v.colorId,
      sizeId: v.sizeId,
      name: v.name,
      value: v.value,
      priceModifier: Number(v.priceModifier),
      stock: v.stock,
      sku: v.sku,
    })),
    sizeChart: product.sizeChart
      .map<StorefrontSizeChartRow>((row) => ({
        id: row.id,
        sizeId: row.sizeId,
        label: row.size.label,
        sortOrder: row.size.sortOrder,
        chest: row.chest !== null ? Number(row.chest) : null,
        length: row.length !== null ? Number(row.length) : null,
        unit: row.unit,
      }))
      .sort((a, b) => a.sortOrder - b.sortOrder),
    occasions: product.occasions.map((o) => o.occasion),
  }

  return {
    product: data,
    reviews: product.reviews.map((r) => ({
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
        initial: r.user.name?.[0]?.toUpperCase() ?? '?',
      },
    })),
  }
}

async function getRelatedProducts(
  product: ProductDetailData
): Promise<ProductCardData[]> {
  // Prefer siblings from the same sub-category, then fill from the parent
  const raw = await db.product.findMany({
    where: {
      id: { not: product.id },
      isActive: true,
      stock: { gt: 0 },
      categoryId: product.category.id,
    },
    take: 4,
    orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
    select: productCardSelect,
  })

  if (raw.length >= 4) return raw.map(toProductCardData)

  const fallback = await db.product.findMany({
    where: {
      id: { not: { in: [product.id, ...raw.map((r) => r.id)] } },
      isActive: true,
      stock: { gt: 0 },
    },
    take: 4 - raw.length,
    orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
    select: productCardSelect,
  })

  return [...raw, ...fallback].map(toProductCardData)
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const product = await db.product.findUnique({
    where: { slug: params.slug, isActive: true },
    select: { name: true, description: true, images: true },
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
      title: `${product.name} | ${brand.name}`,
      description,
      images: [{ url: ogImage, width: 800, height: 1000, alt: product.name }],
    },
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_APP_URL}/products/${params.slug}`,
    },
  }
}

// Products are rendered on request (admin-managed catalogue, no build-time DB
// dependency). See the storefront layout's `dynamic = 'force-dynamic'`.

export default async function ProductPage({ params }: ProductPageProps) {
  const [result, deliverySettings, codSettings] = await Promise.all([
    getProduct(params.slug),
    db.deliverySettings.findFirst({
      select: {
        freeThreshold: true,
        freeEnabled: true,
        defaultDaysMin: true,
        defaultDaysMax: true,
      },
    }),
    db.codSettings.findFirst({
      select: { enabled: true, customerNote: true },
    }),
  ])

  if (!result) notFound()

  const { product, reviews } = result
  const relatedProducts = await getRelatedProducts(product)

  const freeThreshold =
    deliverySettings?.freeEnabled
      ? Number(deliverySettings.freeThreshold)
      : 0
  const daysMin = deliverySettings?.defaultDaysMin ?? 2
  const daysMax = deliverySettings?.defaultDaysMax ?? 4

  const crumbs = [
    { label: 'Home', href: '/' },
    { label: "Girls' Frocks", href: '/products' },
    ...(product.category.parent
      ? [
          {
            label: product.category.parent.name,
            href: `/category/${product.category.parent.slug}`,
          },
        ]
      : []),
    {
      label: product.category.name,
      href: `/category/${product.category.slug}`,
    },
  ]

  return (
    <>
      <div className="mx-auto max-w-container px-5 pb-12 pt-5 sm:px-6 md:pb-16 md:pt-7 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-plum/60"
        >
          {crumbs.map((crumb, index) => (
            <span
              key={`${crumb.href}-${index}`}
              className="inline-flex items-center gap-1.5"
            >
              {index > 0 && <span aria-hidden="true">/</span>}
              <Link
                href={crumb.href}
                className="rounded-sm transition-colors hover:text-plum hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {crumb.label}
              </Link>
            </span>
          ))}
          <span aria-hidden="true">/</span>
          <span className="line-clamp-1 text-rose-deep" aria-current="page">
            {product.name}
          </span>
        </nav>

        <ProductDetailClient
          product={product}
          freeThreshold={freeThreshold}
          daysMin={daysMin}
          daysMax={daysMax}
          codEnabled={codSettings?.enabled ?? true}
          codNote={codSettings?.customerNote ?? null}
        />
      </div>

      {/* Reviews — only shown once real reviews exist */}
      {product.reviewCount > 0 && (
        <section
          id="reviews"
          className="mx-auto max-w-container scroll-mt-24 px-5 pb-12 sm:px-6 lg:px-8"
        >
          <ReviewSection
            productId={product.id}
            avgRating={product.avgRating}
            reviewCount={product.reviewCount}
            initialReviews={reviews}
          />
        </section>
      )}

      {/* Related frocks */}
      {relatedProducts.length > 0 && (
        <>
          <div className="bg-cream">
            <WavyDivider tone="mint" />
          </div>
          <section className="bg-mint-tint pb-12 pt-8 md:pb-16">
            <div className="mx-auto max-w-container px-5 sm:px-6 lg:px-8">
              <SectionHeading
                title="You May Also Like"
                subtitle="More twirl-ready frocks from the Mika wardrobe."
                actionLabel="View all frocks"
                actionHref="/products"
              />
              <ProductGrid products={relatedProducts} />
            </div>
          </section>
          <div className="bg-mint-tint">
            <WavyDivider tone="blush" />
          </div>
        </>
      )}
    </>
  )
}
