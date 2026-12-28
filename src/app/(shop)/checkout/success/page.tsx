// src/app/(shop)/checkout/success/page.tsx
import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import {
  AlertCircle,
  ArrowRight,
  Banknote,
  CheckCircle2,
  Clock,
  Gift,
  MessageCircle,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { formatPrice, getProductImage } from '@/lib/utils'
import { formatSizeLabel } from '@/lib/catalog'
import { CopyOrderButton } from '@/components/checkout/CopyOrderButton'
import { WavyDivider } from '@/components/shared/WavyDivider'
import type { ShippingAddress } from '@/types'

export const metadata: Metadata = {
  title: 'Order Confirmed',
  description: 'Your Mika order has been placed.',
  robots: { index: false },
}

interface SuccessPageProps {
  searchParams: Record<string, string | string[] | undefined>
}

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
}

export default async function CheckoutSuccessPage({
  searchParams,
}: SuccessPageProps) {
  const orderId = firstValue(searchParams.orderId)
  const error = firstValue(searchParams.error)

  if (error === 'payment_failed') {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-container items-center justify-center px-5 py-14 sm:px-6 lg:px-8">
        <div className="w-full max-w-md rounded-2xl border border-outline-variant bg-white p-6 text-center shadow-soft">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-blush-tint">
            <AlertCircle
              className="size-8 text-status-error"
              aria-hidden="true"
            />
          </div>
          <h1 className="mt-4 font-heading text-headline-md font-semibold text-plum">
            Payment could not be processed
          </h1>
          <p className="mt-2 text-body-md text-muted-foreground">
            Your order has been saved. Please contact us or try checking out
            again with Cash on Delivery.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              href="/orders"
              className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-white px-5 py-2.5 text-label-lg text-plum transition-colors hover:bg-blush-tint"
            >
              My Orders
            </Link>
            <Link
              href="/checkout"
              className="inline-flex items-center justify-center rounded-full bg-rose-deep px-5 py-2.5 text-label-lg text-white transition-colors hover:bg-plum"
            >
              Try Again
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!orderId) {
    return <OrderNotFound />
  }

  const [order, session] = await Promise.all([
    db.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            product: { select: { slug: true, images: true } },
            variant: {
              select: {
                name: true,
                value: true,
                color: { select: { name: true } },
                size: { select: { label: true } },
              },
            },
          },
        },
      },
    }),
    auth(),
  ])

  if (!order) {
    return <OrderNotFound />
  }

  const [zone, deliverySettings, codSettings] = await Promise.all([
    order.deliveryProvince
      ? db.deliveryZone.findUnique({
          where: { province: order.deliveryProvince },
          select: { daysMin: true, daysMax: true },
        })
      : Promise.resolve(null),
    db.deliverySettings.findFirst({
      select: { defaultDaysMin: true, defaultDaysMax: true },
    }),
    db.codSettings.findFirst({
      select: { customerNote: true, confirmationRequired: true },
    }),
  ])

  const address = order.shippingAddress as unknown as ShippingAddress
  const subtotal = Number(order.subtotal)
  const discount = Number(order.discount)
  const shippingCost = Number(order.shippingCost)
  const total = Number(order.total)
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)

  const daysMin = zone?.daysMin ?? deliverySettings?.defaultDaysMin ?? 2
  const daysMax = zone?.daysMax ?? deliverySettings?.defaultDaysMax ?? 4

  const firstName = address?.fullName?.trim().split(/\s+/)[0] ?? ''
  const heading = firstName ? `Thank you, ${firstName}!` : 'Thank you!'

  const placedOn = new Intl.DateTimeFormat('en-PK', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(order.createdAt)

  const isOwner = Boolean(
    session?.user?.id &&
      (session.user.role === 'ADMIN' || order.userId === session.user.id)
  )

  const isCod = order.paymentMethod === 'COD'
  const codNote = codSettings?.customerNote ?? null

  return (
    <>
      {/* Confirmation hero */}
      <section className="mx-auto flex max-w-container flex-col items-center gap-4 px-5 pb-8 pt-8 text-center sm:px-6 sm:pt-10 lg:px-8">
        <div
          className="relative flex h-44 w-64 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-blush-tint via-butter-tint to-mint-tint"
          aria-hidden="true"
        >
          <span className="absolute left-5 top-5 size-6 rounded-full bg-white/70" />
          <span className="absolute bottom-6 right-7 size-4 rounded-full bg-white/70" />
          <Sparkles className="absolute right-10 top-7 size-5 text-rose-deep/60" />
          <span className="inline-flex size-20 items-center justify-center rounded-full bg-white/85 shadow-soft">
            <Gift className="size-10 text-rose-deep" />
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-tint px-4 py-1.5 text-label-sm text-mint-foreground">
          <CheckCircle2 className="size-4" aria-hidden="true" />
          Order Confirmed
        </span>

        <h1 className="font-display text-display-lg-mobile font-semibold text-balance text-plum sm:text-[40px] sm:leading-tight">
          {heading}
        </h1>

        <p className="max-w-lg text-pretty text-body-lg text-plum/85">
          {isCod
            ? "Your little frocks are being lovingly packed and will dispatch soon. We'll call you to confirm your Cash on Delivery order before it ships."
            : 'Your order has been received and is being prepared with care.'}
        </p>

        <div className="mt-1 inline-flex flex-wrap items-center justify-center gap-3 rounded-full bg-blush-tint px-5 py-2">
          <span className="text-body-md text-plum">Order Number:</span>
          <span className="text-title-sm font-bold tabular-nums text-rose-deep">
            {order.orderNumber}
          </span>
          <CopyOrderButton orderNumber={order.orderNumber} />
        </div>
      </section>

      {/* Details */}
      <section className="mx-auto max-w-[1100px] px-5 pb-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left column */}
          <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant pb-3">
              <h2 className="font-heading text-headline-md font-semibold text-plum">
                Items Ordered ({itemCount})
              </h2>
              <span className="text-body-md text-plum/75">
                Placed on {placedOn}
              </span>
            </div>

            <div className="flex flex-col divide-y divide-outline-variant">
              {order.items.map((item) => {
                const variantLabel = item.variant
                  ? item.variant.color?.name && item.variant.size?.label
                    ? `${item.variant.color.name} · ${formatSizeLabel(item.variant.size.label)}`
                    : item.variant.size?.label
                      ? formatSizeLabel(item.variant.size.label)
                      : item.variant.value || item.variant.name
                  : null

                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 py-4 sm:gap-5"
                  >
                    <Link
                      href={`/products/${item.product.slug}`}
                      className="relative aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-xl bg-blush-tint sm:w-20"
                    >
                      <Image
                        src={getProductImage(item.product.images)}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <Link
                        href={`/products/${item.product.slug}`}
                        className="font-heading text-title-sm text-pretty text-plum transition-colors hover:text-rose-deep sm:text-title-md"
                      >
                        {item.name}
                      </Link>
                      <span className="text-body-sm text-plum/75 sm:text-body-md">
                        {variantLabel ? `${variantLabel} · ` : ''}Qty:{' '}
                        {item.quantity}
                      </span>
                    </div>
                    <span className="shrink-0 font-heading text-title-sm font-semibold tabular-nums text-plum sm:text-title-md">
                      {formatPrice(Number(item.total))}
                    </span>
                  </div>
                )
              })}
            </div>

            <div className="flex flex-col gap-3 rounded-2xl bg-blush-tint/55 p-5 sm:p-6">
              <div className="flex items-center justify-between text-body-md text-plum/90">
                <span>
                  Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})
                </span>
                <span className="tabular-nums">{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex items-center justify-between text-body-md text-mint-foreground">
                  <span>Discount</span>
                  <span className="font-semibold tabular-nums">
                    −{formatPrice(discount)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between text-body-md text-plum/90">
                <span>Delivery Charge</span>
                <span
                  className={
                    shippingCost === 0
                      ? 'font-semibold text-mint-foreground'
                      : 'tabular-nums'
                  }
                >
                  {shippingCost === 0
                    ? 'Free'
                    : formatPrice(shippingCost)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-rose-deep/20 pt-3">
                <span className="font-heading text-title-md text-plum">
                  Total
                </span>
                <span className="font-heading text-headline-md font-semibold tabular-nums text-rose-deep">
                  {formatPrice(total)}
                </span>
              </div>
              {order.notes && (
                <div className="flex items-start gap-2 border-t border-rose-deep/15 pt-3 text-body-sm text-plum/80">
                  <Gift
                    className="mt-0.5 size-4 shrink-0 text-rose-deep"
                    aria-hidden="true"
                  />
                  <span>
                    <span className="font-bold">Gift note:</span> {order.notes}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right column */}
          <aside className="flex min-w-0 flex-col gap-5 lg:col-span-5">
            <div className="flex flex-col gap-2 rounded-2xl border border-outline-variant bg-white p-5 shadow-soft sm:p-6">
              <div className="flex items-center gap-2 text-rose-deep">
                <Truck className="size-5" aria-hidden="true" />
                <h2 className="font-heading text-title-md text-plum">
                  Delivery Address
                </h2>
              </div>
              <p className="mt-1 text-title-sm text-plum">{address?.fullName}</p>
              <p className="text-body-md text-plum/85">
                {address?.street}
                <br />
                {address?.city}, {address?.province}
                {address?.postalCode ? ` ${address.postalCode}` : ''}
                <br />
                {address?.country ?? 'Pakistan'}
              </p>
              {address?.phone && (
                <p className="text-body-md tabular-nums text-plum/80">
                  {address.phone}
                </p>
              )}
              <div className="mt-2 flex items-center gap-2 border-t border-outline-variant pt-3 text-mint-foreground">
                <Clock className="size-4 shrink-0" aria-hidden="true" />
                <span className="text-body-md">
                  Estimated delivery: {daysMin}–{daysMax} business days
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 rounded-2xl border border-outline-variant bg-white p-5 shadow-soft sm:p-6">
              <div className="flex items-center gap-2 text-rose-deep">
                <Banknote className="size-5" aria-hidden="true" />
                <h2 className="font-heading text-title-md text-plum">
                  Payment Method
                </h2>
              </div>
              <p className="mt-1 text-title-sm text-plum">
                {isCod ? 'Cash on Delivery (COD)' : order.paymentMethod}
              </p>
              <p className="text-body-md text-plum/85">
                {isCod
                  ? `Pay ${formatPrice(total)} in cash at your doorstep when your parcel arrives.`
                  : 'Your payment is being processed.'}
              </p>
              {isCod && codNote && (
                <p className="rounded-xl bg-butter-tint px-3 py-2 text-body-sm text-butter-foreground">
                  {codNote}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3 pt-1">
              <Link
                href="/products"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-rose-deep px-8 py-4 text-label-lg text-white shadow-sm transition-colors duration-150 hover:bg-plum focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream active:scale-95"
              >
                Continue Shopping
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              {isOwner ? (
                <Link
                  href={`/orders/${order.id}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-outline-variant bg-white px-8 py-3.5 text-label-lg text-plum transition-colors duration-150 hover:bg-blush-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ShoppingBag className="size-4" aria-hidden="true" />
                  View Order Details
                </Link>
              ) : (
                <Link
                  href="/contact"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-mint-tint px-8 py-3.5 text-label-lg text-mint-foreground transition-colors duration-150 hover:bg-mint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  Need Help? Contact Us
                </Link>
              )}
            </div>
          </aside>
        </div>
      </section>

      <div className="bg-cream">
        <WavyDivider tone="blush" />
      </div>
    </>
  )
}

function OrderNotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-container items-center justify-center px-5 py-14 sm:px-6 lg:px-8">
      <div className="w-full max-w-md rounded-2xl border border-outline-variant bg-white p-6 text-center shadow-soft">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-blush-tint">
          <ShoppingBag className="size-8 text-plum" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-heading text-headline-md font-semibold text-plum">
          Order not found
        </h1>
        <p className="mt-2 text-body-md text-muted-foreground">
          We couldn&rsquo;t load those order details. If you&rsquo;ve just
          placed an order, check your confirmation call or contact us and
          we&rsquo;ll help right away.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/products"
            className="inline-flex items-center justify-center rounded-full bg-rose-deep px-5 py-2.5 text-label-lg text-white transition-colors hover:bg-plum"
          >
            Continue Shopping
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-white px-5 py-2.5 text-label-lg text-plum transition-colors hover:bg-blush-tint"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  )
}
