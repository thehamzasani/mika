// src/app/(shop)/page.tsx
import Link from 'next/link'
import Image from 'next/image'
import {
  Banknote,
  Cake,
  HeartHandshake,
  Leaf,
  Ruler,
  Sparkles,
  Sun,
  Truck,
} from 'lucide-react'
import { db } from '@/lib/db'
import { formatPrice, getProductImage } from '@/lib/utils'
import {
  productCardSelect,
  toProductCardData,
} from '@/lib/catalog'
import { ProductGrid } from '@/components/product/ProductGrid'
import { OccasionDeck } from '@/components/home/OccasionDeck'
import { WavyDivider } from '@/components/shared/WavyDivider'
import { SectionHeading } from '@/components/shared/SectionHeading'
import type { ProductCardData } from '@/types'

export const dynamic = 'force-dynamic'

// ─── Age bubbles (global size groups) ─────────────────────────────────────────

const AGE_BUBBLES = [
  {
    value: '0-2',
    label: '0–2',
    card: 'bg-blush text-plum',
    dot: 'bg-white/90',
    dashed: 'border-plum/25',
  },
  {
    value: '2-4',
    label: '2–4',
    card: 'bg-mint text-mint-foreground',
    dot: 'bg-white/90',
    dashed: 'border-mint-foreground/25',
  },
  {
    value: '4-6',
    label: '4–6',
    card: 'bg-butter text-butter-foreground',
    dot: 'bg-white/90',
    dashed: 'border-butter-foreground/25',
  },
  {
    value: '6-9',
    label: '6–9',
    card: 'bg-blush-tint text-plum',
    dot: 'bg-white',
    dashed: 'border-rose-deep/30',
  },
  {
    value: '9-12',
    label: '9–12',
    card: 'bg-mint-tint text-mint-foreground',
    dot: 'bg-white',
    dashed: 'border-mint-foreground/25',
  },
] as const

// ─── Occasion card styling ────────────────────────────────────────────────────

const OCCASION_STYLES: Record<
  string,
  { card: string; iconWrap: string; title: string; sub: string; icon: typeof Cake }
> = {
  birthday: {
    card: 'bg-blush-tint',
    iconWrap: 'bg-white text-plum',
    title: 'text-plum',
    sub: 'text-plum/75',
    icon: Cake,
  },
  eid: {
    card: 'bg-butter-tint',
    iconWrap: 'bg-white text-butter-foreground',
    title: 'text-butter-foreground',
    sub: 'text-butter-foreground/80',
    icon: Sparkles,
  },
  wedding: {
    card: 'bg-white border border-outline-variant',
    iconWrap: 'bg-blush-tint text-plum',
    title: 'text-plum',
    sub: 'text-plum/75',
    icon: HeartHandshake,
  },
  everyday: {
    card: 'bg-mint-tint',
    iconWrap: 'bg-white text-mint-foreground',
    title: 'text-mint-foreground',
    sub: 'text-mint-foreground/80',
    icon: Sun,
  },
}

const FALLBACK_OCCASION_STYLES = [
  OCCASION_STYLES.birthday,
  OCCASION_STYLES.eid,
  OCCASION_STYLES.wedding,
  OCCASION_STYLES.everyday,
]

const PRICE_PILLS = [
  'bg-butter text-butter-foreground',
  'bg-mint text-mint-foreground',
  'bg-rose-deep text-white',
  'bg-blush text-plum',
]

// ─── Data fetch ───────────────────────────────────────────────────────────────

async function getHomeData() {
  const [heroProducts, newArrivals, occasions, delivery, cod] = await Promise.all([
    db.product.findMany({
      where: { isActive: true, stock: { gt: 0 } },
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
      take: 6,
      select: { id: true, name: true, slug: true, price: true, images: true },
    }),
    db.product.findMany({
      where: { isActive: true, stock: { gt: 0 } },
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
      take: 8,
      select: productCardSelect,
    }),
    db.occasion.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      select: { id: true, name: true, slug: true, description: true },
    }),
    db.deliverySettings.findFirst({
      select: { freeThreshold: true, freeEnabled: true },
    }),
    db.codSettings.findFirst({ select: { enabled: true } }),
  ])

  return {
    heroProducts: heroProducts.map((p) => ({
      ...p,
      price: Number(p.price),
    })),
    newArrivals: newArrivals.map(toProductCardData) as ProductCardData[],
    occasions,
    freeThreshold:
      delivery?.freeEnabled ? Number(delivery.freeThreshold ?? 0) : 0,
    codEnabled: cod?.enabled ?? true,
  }
}

// ─── Hero decorations ─────────────────────────────────────────────────────────

function Cloud({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 60"
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <path d="M25 50a18 18 0 0 1 2-35.8A25 25 0 0 1 75 18a17 17 0 0 1 18 32H25Z" />
    </svg>
  )
}

function Sparkle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" />
    </svg>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function HomePage() {
  const { heroProducts, newArrivals, occasions, freeThreshold, codEnabled } =
    await getHomeData()

  const marqueeItems =
    heroProducts.length > 0 ? heroProducts : []

  const promises = [
    ...(codEnabled
      ? [
          {
            icon: Banknote,
            title: 'Cash on Delivery',
            body: 'Pay in cash when your Mika parcel reaches your doorstep — available across Pakistan.',
          },
        ]
      : []),
    {
      icon: Truck,
      title:
        freeThreshold > 0
          ? `Free delivery over Rs. ${freeThreshold.toLocaleString('en-PK')}`
          : 'Nationwide delivery',
      body:
        freeThreshold > 0
          ? 'Province-based delivery fees are shown clearly at checkout before you confirm.'
          : 'Province-based delivery fees are shown clearly at checkout before you confirm.',
    },
    {
      icon: Leaf,
      title: 'Thoughtful fabrics',
      body: 'Breathable cottons, soft linings and hand-finished details made for all-day comfort.',
    },
    {
      icon: Ruler,
      title: 'Sizes 0–12Y',
      body: 'Twelve sizes from 0-1Y to 11-12Y, with size charts on selected frocks to help you choose.',
    },
  ]

  return (
    <>
      {/* ── Hero: clothesline sky ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blush-tint via-cream to-cream pb-6 pt-10 md:pb-10 md:pt-16">
        {/* Soft decorative sky doodles */}
        <div
          className="pointer-events-none absolute inset-0 select-none"
          aria-hidden="true"
        >
          <Cloud className="absolute left-[-18px] top-8 w-28 text-white/80 md:left-10 md:w-36" />
          <Cloud className="absolute right-[-24px] top-24 w-32 text-white/70 md:right-8 md:w-44" />
          <Sparkle className="absolute left-8 top-40 w-5 text-rose-deep/30 md:left-24 md:top-28 md:w-6" />
          <Sparkle className="absolute right-10 top-8 w-4 text-butter-foreground/30 md:right-28 md:top-16 md:w-5" />
        </div>

        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center gap-3 px-5 pb-6 pt-2 text-center sm:gap-4 sm:px-6 md:pb-10">
          <h1 className="text-balance font-display text-display-lg-mobile font-semibold text-plum sm:text-[46px] sm:leading-[52px] lg:text-[64px] lg:leading-none">
            Little Frocks, Big Smiles
          </h1>
          <p className="max-w-xl text-pretty text-body-lg text-plum/85">
            Breezy organic cottons and twirl-ready tulle, sun-dried and waiting
            on the line for her next adventure.
          </p>
          {/* Mobile: tilted stitched-patch pill buttons */}
          <div className="flex flex-row items-center justify-center gap-2.5 pt-2 sm:hidden">
            <Link
              href="#new-arrivals"
              className="group relative inline-flex min-h-[44px] flex-1 -rotate-1 items-center justify-center whitespace-nowrap rounded-full bg-blush p-1 text-label-lg text-blush-foreground shadow-[0_4px_0_rgba(74,46,79,0.16)] transition-all duration-150 ease-out hover:rotate-0 hover:bg-blush-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 focus-visible:ring-offset-cream active:translate-y-0.5 active:shadow-none"
            >
              <span className="inline-flex items-center justify-center rounded-full border-2 border-dashed border-white px-4 py-1.5">
                <span className="text-label-lg whitespace-nowrap">
                  Shop New Arrivals
                </span>
              </span>
            </Link>
            <Link
              href="#shop-by-age"
              className="group relative inline-flex min-h-[44px] flex-1 rotate-1 items-center justify-center whitespace-nowrap rounded-full bg-mint p-1 text-label-lg text-mint-foreground shadow-[0_4px_0_rgba(22,54,41,0.16)] transition-all duration-150 ease-out hover:rotate-0 hover:bg-mint-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 focus-visible:ring-offset-cream active:translate-y-0.5 active:shadow-none"
            >
              <span className="inline-flex items-center justify-center rounded-full border-2 border-dashed border-white px-4 py-1.5">
                <span className="text-label-lg whitespace-nowrap">Shop by Age</span>
              </span>
            </Link>
          </div>

          {/* Tablet & desktop */}
          <div className="hidden flex-row items-center justify-center gap-4 pt-4 sm:flex">
            <Link
              href="#new-arrivals"
              className="inline-flex flex-1 items-center justify-center whitespace-nowrap rounded-full bg-rose-deep px-8 py-3.5 text-label-lg text-white shadow-sm transition-colors duration-150 hover:bg-plum focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream active:scale-95"
            >
              Shop New Arrivals
            </Link>
            <Link
              href="#shop-by-age"
              className="inline-flex flex-1 items-center justify-center whitespace-nowrap rounded-full bg-mint px-8 py-3.5 text-label-lg text-mint-foreground shadow-sm transition-colors duration-150 hover:bg-mint-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream active:scale-95"
            >
              Shop by Age
            </Link>
          </div>
        </div>

        {/* Clothesline marquee */}
        {marqueeItems.length > 0 && (
          <div className="relative pb-2 pt-4">
            <svg
              aria-hidden="true"
              viewBox="0 0 1200 60"
              preserveAspectRatio="none"
              className="absolute inset-x-0 top-2 h-12 w-full text-rose-deep/30 md:top-3"
            >
              <path
                d="M0,38 C200,56 400,14 600,26 C800,38 1000,10 1200,24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>

            <div className="clothesline-marquee relative z-20 overflow-hidden pb-4 pt-3 md:pb-6 md:pt-4">
              <div className="clothesline-track">
                {[0, 1].map((copy) => (
                  <div
                    key={copy}
                    aria-hidden={copy === 1 ? 'true' : undefined}
                    className="flex shrink-0 items-start gap-5 pr-5 sm:gap-8 sm:pr-8"
                  >
                    {marqueeItems.map((product, i) => (
                      <Link
                        key={`${copy}-${product.id}`}
                        href={`/products/${product.slug}`}
                        tabIndex={copy === 1 ? -1 : undefined}
                        style={{
                          animationDelay: `${-(i * 0.8)}s`,
                          animationDuration: `${3.4 + (i % 3) * 0.3}s`,
                        }}
                        className="clothesline-sway group flex w-36 shrink-0 flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream sm:w-40 md:w-44 lg:w-52"
                      >
                        <span
                          aria-hidden="true"
                          className="relative z-10 h-5 w-3 rounded-sm border border-butter-foreground/20 bg-butter shadow-sm sm:h-6 sm:w-3.5"
                        />
                        <div className="relative -mt-2 w-full -rotate-1 rounded-xl transition-transform duration-250 group-hover:rotate-0">
                          <div className="rounded-xl bg-white p-2 shadow-soft">
                            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-blush-tint">
                              <Image
                                src={getProductImage(product.images)}
                                alt={
                                  copy === 0
                                    ? `${product.name} on the clothesline`
                                    : ''
                                }
                                fill
                                sizes="(max-width: 640px) 144px, 208px"
                                className="object-cover"
                              />
                            </div>
                            <div className="mt-2 flex flex-col items-center gap-1.5 px-1 pb-1">
                              <span className="max-w-full truncate text-title-sm font-bold text-plum">
                                {product.name}
                              </span>
                              <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-label-sm tabular-nums ${
                                  PRICE_PILLS[i % PRICE_PILLS.length]
                                }`}
                              >
                                {formatPrice(product.price)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      <WavyDivider tone="white" />

      {/* ── Shop by Age ───────────────────────────────────────────────────── */}
      <section
        id="shop-by-age"
        className="scroll-mt-24 bg-white py-10 md:py-14"
      >
        <div className="mx-auto flex max-w-container flex-col gap-6 px-5 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-1.5 text-center">
            <h2 className="font-heading text-headline-lg font-semibold text-plum">
              Shop by Age
            </h2>
            <p className="text-body-md text-muted-foreground">
              Pick a sewing button to filter frocks by her age
            </p>
          </div>

          <div
            className="no-scrollbar -mx-5 flex snap-x snap-mandatory items-center gap-4 overflow-x-auto px-5 py-3 sm:mx-0 sm:justify-center sm:gap-6 sm:px-0 lg:gap-8"
            role="group"
            aria-label="Filter frocks by age"
          >
            {AGE_BUBBLES.map((bubble) => (
              <Link
                key={bubble.value}
                href={`/products?age=${bubble.value}`}
                aria-label={`Shop frocks for ages ${bubble.label} years`}
                className={`relative flex size-24 shrink-0 snap-center flex-col items-center justify-center rounded-full border-4 border-white shadow-[0_8px_20px_rgba(74,46,79,0.10)] transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-95 md:size-28 ${bubble.card}`}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-1.5 rounded-full border border-dashed md:inset-2 ${bubble.dashed}`}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 flex items-center gap-3 md:top-3.5"
                >
                  <span className={`size-1.5 rounded-full ${bubble.dot}`} />
                  <span className={`size-1.5 rounded-full ${bubble.dot}`} />
                </span>
                <span className="relative z-10 font-heading text-title-md font-semibold leading-tight tabular-nums md:text-xl">
                  {bubble.label}
                </span>
                <span className="relative z-10 text-xs font-bold leading-tight md:text-body-md">
                  years
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 flex items-center gap-3 md:bottom-3.5"
                >
                  <span className={`size-1.5 rounded-full ${bubble.dot}`} />
                  <span className={`size-1.5 rounded-full ${bubble.dot}`} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <WavyDivider tone="cream" />

      {/* ── Shop by Occasion ──────────────────────────────────────────────── */}
      {occasions.length > 0 && (
        <section
          id="occasions"
          className="scroll-mt-24 overflow-x-clip bg-cream"
        >
          {/* Mobile: interactive swipe deck */}
          <div className="px-5 py-10 md:hidden">
            <OccasionDeck occasions={occasions} />
          </div>

          {/* Desktop: existing occasion grid */}
          <div className="mx-auto hidden max-w-container px-5 py-14 sm:px-6 md:block lg:px-8">
            <SectionHeading
              title="Shop by Occasion"
              actionLabel="View all frocks"
              actionHref="/products"
            />
            <div className="grid grid-cols-2 items-stretch gap-4 md:grid-cols-4 md:gap-5">
              {occasions.map((occasion, index) => {
                const style =
                  OCCASION_STYLES[occasion.slug] ??
                  FALLBACK_OCCASION_STYLES[
                    index % FALLBACK_OCCASION_STYLES.length
                  ]
                const Icon = style.icon
                return (
                  <Link
                    key={occasion.id}
                    href={`/products?occasion=${occasion.slug}`}
                    className={`group flex h-full min-h-[148px] flex-col justify-between gap-4 rounded-2xl p-4 shadow-soft transition-transform duration-250 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream sm:min-h-[164px] sm:p-5 ${style.card}`}
                  >
                    <span
                      className={`inline-flex size-10 items-center justify-center rounded-full ${style.iconWrap}`}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="flex flex-col gap-1">
                      <span
                        className={`font-heading text-title-md font-semibold ${style.title}`}
                      >
                        {occasion.name}
                      </span>
                      <span
                        className={`line-clamp-2 text-body-sm font-semibold ${style.sub}`}
                      >
                        {occasion.description ??
                          `Frocks for every ${occasion.name.toLowerCase()} moment.`}
                      </span>
                    </span>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── New Arrivals ──────────────────────────────────────────────────── */}
      {newArrivals.length > 0 && (
        <section
          id="new-arrivals"
          className="scroll-mt-24 bg-cream pb-12 pt-4 md:pb-16"
        >
          <div className="mx-auto max-w-container px-5 sm:px-6 lg:px-8">
            <SectionHeading
              title="New Arrivals"
              actionLabel="View all"
              actionHref="/products?sort=newest"
            />
            <ProductGrid products={newArrivals} />
          </div>
        </section>
      )}

      <WavyDivider tone="mint" />

      {/* ── The Mika Promise (factual trust points) ──────────────────────── */}
      <section className="bg-mint-tint py-10 md:py-14">
        <div className="mx-auto max-w-container px-5 sm:px-6 lg:px-8">
          <SectionHeading
            title="The Mika Promise"
            subtitle="Thoughtful details in every parcel, from our family to yours."
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {promises.map((point) => {
              const Icon = point.icon
              return (
                <article
                  key={point.title}
                  className="flex h-full flex-col gap-3 rounded-2xl bg-white p-5 shadow-soft"
                >
                  <span className="inline-flex size-10 items-center justify-center rounded-full bg-blush-tint text-plum">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-heading text-title-md font-semibold text-plum">
                    {point.title}
                  </h3>
                  <p className="text-body-md text-muted-foreground">
                    {point.body}
                  </p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* Wave from mint into the blush footer rendered in the shop layout */}
      <div className="bg-mint-tint">
        <WavyDivider tone="blush" />
      </div>
    </>
  )
}
