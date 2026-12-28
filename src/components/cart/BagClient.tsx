// src/components/cart/BagClient.tsx
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  ArrowRight,
  Banknote,
  Gift,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react'
import { toast } from 'sonner'
import { useCartStore } from '@/store/cartStore'
import { formatPrice, getProductImage } from '@/lib/utils'
import { QuantityStepper } from '@/components/shared/QuantityStepper'

interface BagClientProps {
  freeThreshold: number
  freeEnabled: boolean
  daysMin: number
  daysMax: number
  codEnabled: boolean
}

export function BagClient({
  freeThreshold,
  freeEnabled,
  daysMin,
  daysMax,
  codEnabled,
}: BagClientProps) {
  const [mounted, setMounted] = useState(false)

  const items = useCartStore((s) => s.items)
  const subtotal = useCartStore((s) => s.subtotal())
  const discountAmount = useCartStore((s) => s.discountAmount())
  const total = useCartStore((s) => s.total())
  const appliedCoupon = useCartStore((s) => s.appliedCoupon)
  const giftNote = useCartStore((s) => s.giftNote)
  const updateQuantity = useCartStore((s) => s.updateQuantity)
  const removeItem = useCartStore((s) => s.removeItem)
  const setGiftNote = useCartStore((s) => s.setGiftNote)

  useEffect(() => {
    setMounted(true)
  }, [])

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const freeUnlocked =
    freeEnabled && subtotal > 0 && subtotal >= freeThreshold
  const remainingForFree = Math.max(0, freeThreshold - subtotal)
  const progress =
    freeEnabled && freeThreshold > 0
      ? Math.min(100, (subtotal / freeThreshold) * 100)
      : 0

  if (!mounted) {
    return (
      <div className="mx-auto max-w-container px-5 pb-14 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <div className="h-4 w-40 animate-pulse rounded-full bg-white/80" />
        <div className="mt-4 h-10 w-64 animate-pulse rounded-full bg-white/80" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="flex flex-col gap-3">
            <div className="h-16 animate-pulse rounded-2xl bg-mint-tint/60" />
            <div className="h-32 animate-pulse rounded-2xl bg-white shadow-soft" />
            <div className="h-32 animate-pulse rounded-2xl bg-white shadow-soft" />
          </div>
          <div className="h-72 animate-pulse rounded-2xl bg-blush-tint/60" />
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-container px-5 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-body-md text-plum/80"
        >
          <Link
            href="/"
            className="rounded-sm transition-colors hover:text-rose-deep hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Home
          </Link>
          <span aria-hidden="true" className="text-plum/50">
            /
          </span>
          <span className="font-semibold text-rose-deep" aria-current="page">
            Shopping Bag
          </span>
        </nav>

        <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-outline-variant bg-white px-5 py-14 text-center shadow-soft">
          <span className="inline-flex size-16 items-center justify-center rounded-full bg-blush-tint text-plum">
            <ShoppingBag className="size-8" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-heading text-headline-md font-semibold text-plum">
            Your shopping bag is empty
          </h1>
          <p className="mt-2 max-w-sm text-pretty text-body-md text-muted-foreground">
            Discover twirl-ready frocks for every celebration and everyday
            adventure.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-rose-deep px-6 py-3 text-label-lg text-white shadow-sm transition-colors duration-150 hover:bg-plum focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream active:scale-95"
          >
            Browse frocks
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-container px-5 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      {/* Breadcrumb + heading */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-body-md text-plum/80"
      >
        <Link
          href="/"
          className="rounded-sm transition-colors hover:text-rose-deep hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Home
        </Link>
        <span aria-hidden="true" className="text-plum/50">
          /
        </span>
        <span className="font-semibold text-rose-deep" aria-current="page">
          Shopping Bag
        </span>
      </nav>

      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-display-lg-mobile font-semibold text-plum sm:text-[40px] sm:leading-tight">
            Your Shopping Bag
          </h1>
          <span className="rounded-full bg-blush-tint px-3 py-1 text-label-sm tabular-nums text-plum">
            {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </span>
        </div>
        <Link
          href="/products"
          className="text-label-lg text-rose-deep transition-colors hover:text-plum hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Continue shopping
        </Link>
      </div>

      <div className="mt-6 grid items-start gap-8 sm:mt-8 lg:grid-cols-[1.35fr_0.65fr] lg:gap-14">
        {/* Left column */}
        <div className="flex min-w-0 flex-col gap-6">
          {/* Delivery banner */}
          {freeEnabled ? (
            <div className="flex items-center gap-3 rounded-2xl bg-mint-tint px-4 py-3.5 sm:px-5">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-mint-foreground">
                <Truck className="size-5" aria-hidden="true" />
              </span>
              <div className="flex flex-1 flex-col gap-0.5">
                <span className="text-body-md font-bold text-mint-foreground">
                  {freeUnlocked
                    ? 'Free Delivery Unlocked!'
                    : `Add ${formatPrice(remainingForFree)} more for Free Delivery`}
                </span>
                <span className="text-body-sm text-mint-foreground/80">
                  {freeUnlocked
                    ? 'Your order qualifies for complimentary delivery anywhere in Pakistan.'
                    : `Free delivery on orders over ${formatPrice(freeThreshold)}.`}
                </span>
                {!freeUnlocked && freeThreshold > 0 && (
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/70">
                    <div
                      className="h-full rounded-full bg-mint transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-2xl bg-mint-tint px-4 py-3.5 sm:px-5">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-mint-foreground">
                <Truck className="size-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="text-body-md font-bold text-mint-foreground">
                  {daysMin}–{daysMax} business days delivery
                </span>
                <span className="text-body-sm text-mint-foreground/80">
                  Delivery fee is calculated by province at checkout.
                </span>
              </div>
            </div>
          )}

          {/* Items */}
          <section
            aria-label="Items in bag"
            className="flex flex-col gap-3 sm:gap-0 sm:divide-y sm:divide-rose-deep/15 sm:border-y sm:border-rose-deep/15"
          >
            {items.map((item) => {
              const lineTotal = item.priceSnapshot * item.quantity
              const priceChanged =
                Math.abs(item.currentPrice - item.priceSnapshot) > 0.01
              const maxQty = Math.max(1, item.stock)

              return (
                <article
                  key={item.id}
                  className="grid grid-cols-[84px_1fr] items-start gap-4 rounded-2xl bg-white p-3 shadow-soft sm:grid-cols-[112px_1fr_auto] sm:gap-6 sm:rounded-none sm:bg-transparent sm:p-0 sm:py-6 sm:shadow-none"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    className="relative block aspect-[3/4] w-full overflow-hidden rounded-xl bg-blush-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:rounded-2xl"
                    aria-label={`View ${item.name}`}
                  >
                    <Image
                      src={getProductImage(item.image ? [item.image] : [])}
                      alt={item.name}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-col gap-1.5">
                    <Link
                      href={`/products/${item.slug}`}
                      className="font-heading text-title-sm text-pretty text-plum transition-colors hover:text-rose-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-title-md"
                    >
                      {item.name}
                    </Link>

                    {item.variantLabel && (
                      <p className="text-body-sm text-plum/75 sm:text-body-md">
                        {item.variantLabel}
                      </p>
                    )}

                    <span className="text-body-sm tabular-nums text-rose-deep sm:text-body-md">
                      {formatPrice(item.priceSnapshot)} each
                    </span>

                    {priceChanged && (
                      <p className="text-xs font-semibold text-status-warning">
                        Price updated — was{' '}
                        {formatPrice(item.currentPrice)}, now{' '}
                        {formatPrice(item.priceSnapshot)}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 sm:pt-3">
                      <QuantityStepper
                        value={item.quantity}
                        onChange={(next) =>
                          updateQuantity(item.productId, item.variantId, next)
                        }
                        min={1}
                        max={maxQty}
                        size="sm"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          removeItem(item.productId, item.variantId)
                          toast.success('Removed from bag')
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-body-sm text-plum/75 transition-colors hover:text-rose-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-body-md"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                        Remove
                        <span className="sr-only">{item.name}</span>
                      </button>
                      <span className="ml-auto font-heading text-title-sm font-semibold tabular-nums text-plum sm:hidden">
                        {formatPrice(lineTotal)}
                      </span>
                    </div>
                  </div>

                  <div className="hidden text-right sm:block">
                    <span className="font-heading text-title-md font-semibold tabular-nums text-plum">
                      {formatPrice(lineTotal)}
                    </span>
                  </div>
                </article>
              )
            })}
          </section>

          {/* Gift note */}
          <section className="flex flex-col gap-1.5 rounded-2xl bg-white p-4 shadow-soft sm:p-5">
            <label
              htmlFor="gift-note"
              className="flex items-center gap-2 text-title-sm text-plum"
            >
              <Gift className="size-4 text-rose-deep" aria-hidden="true" />
              Gift note <span className="font-normal text-plum/65">(optional)</span>
            </label>
            <input
              id="gift-note"
              type="text"
              value={giftNote}
              onChange={(event) => setGiftNote(event.target.value)}
              maxLength={200}
              placeholder="Write a sweet birthday or festive message..."
              className="w-full rounded-full border border-outline-variant bg-cream px-4 py-2.5 text-body-md text-plum placeholder:text-plum/50 focus:border-plum focus:outline-none focus:ring-2 focus:ring-blush"
            />
            <p className="px-2 text-xs text-muted-foreground">
              We&rsquo;ll include this note with your parcel when possible.
            </p>
          </section>
        </div>

        {/* Summary */}
        <aside className="flex flex-col gap-4 rounded-2xl bg-blush-tint/65 p-5 sm:p-7 lg:sticky lg:top-24">
          <h2 className="font-heading text-headline-md font-semibold text-plum">
            Bag Summary
          </h2>

          <div className="flex flex-col gap-3 border-t border-rose-deep/15 pt-1 text-body-md text-plum/90">
            <div className="flex items-center justify-between">
              <span>
                Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})
              </span>
              <span className="font-semibold tabular-nums text-plum">
                {formatPrice(subtotal)}
              </span>
            </div>

            {appliedCoupon && discountAmount > 0 && (
              <div className="flex items-center justify-between text-mint-foreground">
                <span>Discount ({appliedCoupon.code})</span>
                <span className="font-semibold tabular-nums">
                  −{formatPrice(discountAmount)}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between">
              <span>Delivery</span>
              {freeUnlocked ? (
                <span className="font-semibold text-mint-foreground">
                  Free
                </span>
              ) : (
                <span className="text-body-sm text-plum/70">
                  Calculated by province
                </span>
              )}
            </div>
          </div>

          <div className="flex items-baseline justify-between border-t border-rose-deep/20 pt-4">
            <span className="font-heading text-title-md text-plum">Total</span>
            <span className="font-heading text-headline-md font-semibold tabular-nums text-plum">
              {formatPrice(total)}
            </span>
          </div>

          <div className="flex flex-col gap-3 pt-1">
            <Link
              href="/checkout"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-rose-deep px-6 py-3.5 text-label-lg text-white shadow-sm transition-colors duration-150 hover:bg-plum focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream active:scale-95"
            >
              Proceed to Checkout — {formatPrice(total)}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/products"
              className="rounded-full py-2 text-center text-label-sm text-rose-deep transition-colors hover:text-plum hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Continue Shopping
            </Link>
          </div>

          <div className="flex flex-col gap-2 border-t border-rose-deep/15 pt-4 text-body-sm text-plum/80">
            {codEnabled && (
              <span className="flex items-center gap-2">
                <Banknote
                  className="size-4 shrink-0 text-status-success"
                  aria-hidden="true"
                />
                Cash on Delivery available nationwide
              </span>
            )}
            <span className="flex items-center gap-2">
              <Truck
                className="size-4 shrink-0 text-rose-deep"
                aria-hidden="true"
              />
              {freeEnabled
                ? `Free delivery over ${formatPrice(freeThreshold)}`
                : `${daysMin}–${daysMax} business days delivery`}
            </span>
          </div>
        </aside>
      </div>
    </div>
  )
}
