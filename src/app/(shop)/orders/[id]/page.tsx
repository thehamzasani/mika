// src/app/(shop)/orders/[id]/page.tsx
import { notFound, redirect } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Package, Truck, CreditCard, MapPin, Clock, AlertCircle } from 'lucide-react'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { formatDate, formatDateTime, formatPrice, getProductImage } from '@/lib/utils'
import { ORDER_STATUSES, PAYMENT_METHODS } from '@/lib/constants'
import { getBankDetails } from '@/lib/payments/hbl'
import { formatSizeLabel } from '@/lib/catalog'
import type { ShippingAddress } from '@/types'
import type { Metadata } from 'next'

interface OrderDetailPageProps {
  params: { id: string }
}

export async function generateMetadata(): Promise<Metadata> {
  return { title: 'Order Details' }
}

export const dynamic = 'force-dynamic'

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const session = await auth()
  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=/orders/${params.id}`)
  }

  const order = await db.order.findUnique({
    where: { id: params.id },
    include: {
      items: {
        include: {
          product: {
            select: { id: true, name: true, slug: true, images: true },
          },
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
      statusHistory: {
        orderBy: { createdAt: 'asc' },
      },
    },
  })

  if (!order) notFound()

  // Only allow owner or admin
  const isAdmin = session.user.role === 'ADMIN'
  if (!isAdmin && order.userId !== session.user.id) {
    notFound()
  }

  const statusStyle =
    ORDER_STATUSES[order.status as keyof typeof ORDER_STATUSES]
  const paymentMethod =
    PAYMENT_METHODS[order.paymentMethod as keyof typeof PAYMENT_METHODS]
  const address = order.shippingAddress as unknown as ShippingAddress
  const bankDetails = getBankDetails()

  const subtotal = Number(order.subtotal)
  const discount = Number(order.discount)
  const shipping = Number(order.shippingCost)
  const total = Number(order.total)

  return (
    <main className="bg-cream">
      <div className="mx-auto max-w-container px-5 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-2 text-body-md text-plum/75"
        >
          <Link
            href="/orders"
            className="rounded-sm transition-colors hover:text-rose-deep hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            My Orders
          </Link>
          <span aria-hidden="true" className="text-plum/40">
            /
          </span>
          <span className="font-mono font-semibold text-plum" aria-current="page">
            {order.orderNumber}
          </span>
        </nav>

        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2">
            <Package className="size-5 text-rose-deep" aria-hidden="true" />
            <h1 className="font-display text-headline-lg text-plum">
              Order Details
            </h1>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-body-md font-bold text-plum/80">
              {order.orderNumber}
            </span>
            <span className="text-body-sm text-plum/60">
              {formatDate(order.createdAt)}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                statusStyle?.badgeClass ??
                'border-outline-variant bg-white text-plum'
              }`}
            >
              {statusStyle?.label ?? order.status}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
          {/* Left column */}
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            {/* COD pending notice */}
            {order.paymentMethod === 'COD' &&
              order.status === 'PENDING' &&
              !order.codConfirmed && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-butter bg-butter-tint p-4 text-butter-foreground">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <div className="text-body-md">
                    <p className="font-bold">Awaiting confirmation call</p>
                    <p className="mt-0.5 text-plum/80">
                      Our team will call you shortly to confirm this order.
                      Please keep your phone available.
                    </p>
                  </div>
                </div>
              )}

            {/* Order items */}
            <section className="rounded-2xl border border-outline-variant bg-white p-5 shadow-soft sm:p-6">
              <h2 className="border-b border-outline-variant pb-3 font-heading text-title-md font-semibold text-plum">
                Items Ordered ({order.items.length})
              </h2>
              <div className="flex flex-col gap-4 pt-4">
                {order.items.map((item) => {
                  const variantLabel = item.variant
                    ? item.variant.color?.name && item.variant.size?.label
                      ? `${item.variant.color.name} · ${formatSizeLabel(item.variant.size.label)}`
                      : item.variant.size?.label
                        ? formatSizeLabel(item.variant.size.label)
                        : item.variant.value || item.variant.name
                    : null

                  return (
                    <div key={item.id} className="flex items-start gap-3.5">
                      <Link
                        href={`/products/${item.product.slug}`}
                        className="relative aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-xl border border-outline-variant bg-blush-tint"
                      >
                        <Image
                          src={getProductImage(item.product.images)}
                          alt={item.name}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/products/${item.product.slug}`}
                          className="font-heading text-title-sm text-pretty text-plum transition-colors hover:text-rose-deep"
                        >
                          {item.name}
                        </Link>
                        {variantLabel && (
                          <p className="mt-0.5 text-body-sm text-plum/65">
                            {variantLabel}
                          </p>
                        )}
                        <p className="text-body-sm text-plum/50">
                          Qty: {item.quantity}
                          {item.sku ? ` · SKU: ${item.sku}` : ''}
                        </p>
                        <p className="mt-1 text-body-sm text-plum/70">
                          {formatPrice(Number(item.price))} each
                        </p>
                      </div>
                      <p className="shrink-0 font-heading text-title-sm font-semibold tabular-nums text-plum">
                        {formatPrice(Number(item.total))}
                      </p>
                    </div>
                  )
                })}
              </div>

              {/* Price breakdown */}
              <div className="mt-5 flex flex-col gap-2 border-t border-outline-variant pt-4 text-body-md">
                <div className="flex justify-between text-plum/75">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-mint-foreground">
                    <span>Discount</span>
                    <span className="tabular-nums">−{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-plum/75">
                  <span>Delivery</span>
                  <span className="tabular-nums">
                    {shipping === 0 ? 'FREE' : formatPrice(shipping)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-outline-variant pt-3 font-heading text-title-md font-semibold text-plum">
                  <span>Total</span>
                  <span className="tabular-nums text-rose-deep">
                    {formatPrice(total)}
                  </span>
                </div>
              </div>
            </section>

            {/* Shipping address */}
            <section className="rounded-2xl border border-outline-variant bg-white p-5 shadow-soft sm:p-6">
              <h2 className="flex items-center gap-2 border-b border-outline-variant pb-3 font-heading text-title-md font-semibold text-plum">
                <MapPin className="size-4 text-rose-deep" aria-hidden="true" />
                Delivery Address
              </h2>
              <div className="mt-4 flex flex-col gap-0.5 text-body-md text-plum/80">
                <p className="font-bold text-plum">{address.fullName}</p>
                <p>{address.phone}</p>
                <p>{address.street}</p>
                <p>
                  {address.city}, {address.province}
                  {address.postalCode ? ` ${address.postalCode}` : ''}
                </p>
                <p>{address.country}</p>
              </div>
            </section>

            {/* Payment info */}
            <section className="rounded-2xl border border-outline-variant bg-white p-5 shadow-soft sm:p-6">
              <h2 className="flex items-center gap-2 border-b border-outline-variant pb-3 font-heading text-title-md font-semibold text-plum">
                <CreditCard className="size-4 text-rose-deep" aria-hidden="true" />
                Payment
              </h2>
              <div className="mt-4 flex flex-col gap-3 text-body-md">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-plum/65">Method</span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                      paymentMethod?.badgeClass ??
                      'border-outline-variant bg-cream text-plum'
                    }`}
                  >
                    {paymentMethod?.label ?? order.paymentMethod}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-plum/65">Status</span>
                  <span
                    className={`text-label-sm ${
                      order.paymentStatus === 'PAID'
                        ? 'text-mint-foreground'
                        : order.paymentStatus === 'FAILED'
                          ? 'text-status-error'
                          : 'text-butter-foreground'
                    }`}
                  >
                    {order.paymentStatus}
                  </span>
                </div>

                {/* HBL pending — show bank details again (legacy orders) */}
                {order.paymentMethod === 'HBL_TRANSFER' &&
                  order.paymentStatus === 'PENDING' && (
                    <div className="mt-1 rounded-xl border border-mint bg-mint-tint/60 p-4 text-body-sm">
                      <p className="font-bold text-mint-foreground">
                        Bank Transfer Details
                      </p>
                      <div className="mt-3 flex flex-col gap-1.5 text-plum/80">
                        <div className="flex justify-between gap-3">
                          <span className="text-plum/60">Account</span>
                          <span className="font-semibold">
                            {bankDetails.accountTitle}
                          </span>
                        </div>
                        <div className="flex justify-between gap-3">
                          <span className="text-plum/60">Account #</span>
                          <span className="font-mono">
                            {bankDetails.accountNumber}
                          </span>
                        </div>
                        {bankDetails.iban && (
                          <div className="flex justify-between gap-3">
                            <span className="text-plum/60">IBAN</span>
                            <span className="break-all font-mono">
                              {bankDetails.iban}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between gap-3">
                          <span className="text-plum/60">Bank</span>
                          <span className="font-semibold">
                            {bankDetails.bankName}
                          </span>
                        </div>
                      </div>
                      <div className="mt-3 border-t border-mint pt-3">
                        <p className="font-bold text-mint-foreground">
                          Transfer amount: {formatPrice(total)}
                        </p>
                        <p className="mt-0.5 text-body-sm text-plum/65">
                          Include order #{order.orderNumber} in the description
                        </p>
                      </div>
                    </div>
                  )}
              </div>
            </section>
          </div>

          {/* Right column — status timeline */}
          <div className="w-full shrink-0 lg:w-[320px]">
            <div className="rounded-2xl border border-outline-variant bg-white p-5 shadow-soft lg:sticky lg:top-4">
              <h2 className="flex items-center gap-2 border-b border-outline-variant pb-3 font-heading text-title-md font-semibold text-plum">
                <Clock className="size-4 text-rose-deep" aria-hidden="true" />
                Order Timeline
              </h2>

              {order.trackingNumber && (
                <div className="mt-4 rounded-xl border border-blush bg-blush-tint p-3 text-body-sm">
                  <p className="flex items-center gap-1.5 font-bold text-plum">
                    <Truck className="size-3.5" aria-hidden="true" />
                    Tracking Number
                  </p>
                  <p className="mt-1 font-mono text-body-md text-plum">
                    {order.trackingNumber}
                  </p>
                </div>
              )}

              {/* Timeline entries */}
              <div className="mt-4">
                {order.statusHistory.map((entry, i) => {
                  const entryStyle =
                    ORDER_STATUSES[entry.status as keyof typeof ORDER_STATUSES]
                  const isLast = i === order.statusHistory.length - 1

                  return (
                    <div key={entry.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div
                          className={`mt-1 size-3 shrink-0 rounded-full border-2 ${
                            isLast
                              ? 'border-rose-deep bg-rose-deep'
                              : 'border-outline-variant bg-white'
                          }`}
                        />
                        {!isLast && (
                          <div className="my-1 min-h-[18px] w-px flex-1 bg-outline-variant" />
                        )}
                      </div>

                      <div className="pb-4">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                            entryStyle?.badgeClass ??
                            'border-outline-variant bg-cream text-plum'
                          }`}
                        >
                          {entryStyle?.label ?? entry.status}
                        </span>
                        <p className="mt-1 text-body-sm text-plum/55">
                          {formatDateTime(entry.createdAt)}
                        </p>
                        {entry.note && (
                          <p className="mt-1 text-body-sm text-plum/75">
                            {entry.note}
                          </p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
