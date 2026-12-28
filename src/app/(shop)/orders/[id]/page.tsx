// src/app/(shop)/orders/[id]/page.tsx
import { notFound, redirect } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Package, Truck, CreditCard, MapPin, Clock, AlertCircle } from 'lucide-react'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { formatDate, formatDateTime, formatPrice, getProductImage } from '@/lib/utils'
import { ORDER_STATUSES, PAYMENT_METHODS, PKR_CURRENCY } from '@/lib/constants'
import { getBankDetails } from '@/lib/payments/hbl'
import type { ShippingAddress } from '@/types'
import type { Metadata } from 'next'

interface OrderDetailPageProps {
  params: { id: string }
}

export async function generateMetadata({
  params,
}: OrderDetailPageProps): Promise<Metadata> {
  return { title: `Order Details` }
}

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
            select: { name: true, value: true },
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
    <main className="bg-surface-page min-h-screen pb-16 md:pb-0">
      <div className="max-w-screen-xl mx-auto px-3 md:px-6 lg:px-8 py-4">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-4">
          <Link href="/orders" className="hover:text-brand transition-colors">
            My Orders
          </Link>
          <span>/</span>
          <span className="text-gray-700 font-mono font-semibold">
            {order.orderNumber}
          </span>
        </nav>

        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Package className="w-4 h-4 text-brand" />
              <h1 className="text-base font-bold text-gray-900">
                Order Details
              </h1>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-bold text-gray-600">
                {order.orderNumber}
              </span>
              <span className="text-[10px] text-gray-400">
                {formatDate(order.createdAt)}
              </span>
              <span
                className={`text-[9px] font-bold px-1.5 py-0.5 rounded-sm border ${statusStyle?.badgeClass ?? 'bg-gray-50 text-gray-700 border-gray-200'}`}
              >
                {statusStyle?.label ?? order.status}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-4">
          {/* Left column */}
          <div className="flex-1 min-w-0 space-y-3">
            {/* COD pending notice */}
            {order.paymentMethod === 'COD' &&
              order.status === 'PENDING' &&
              !order.codConfirmed && (
                <div className="bg-yellow-50 border border-yellow-200 rounded p-3 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div className="text-xs text-amber-800">
                    <p className="font-semibold mb-0.5">Awaiting Confirmation Call</p>
                    <p>
                      Our team will call you shortly to confirm this order.
                      Please keep your phone available.
                    </p>
                  </div>
                </div>
              )}

            {/* Order items */}
            <div className="bg-white border border-surface-border rounded p-4">
              <h2 className="text-sm font-bold text-gray-900 border-b border-surface-border pb-2 mb-3">
                Items Ordered ({order.items.length})
              </h2>
              <div className="space-y-3">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-start gap-3">
                    <Link href={`/products/${item.product.slug}`}>
                      <div className="w-12 h-12 flex-shrink-0 border border-surface-border rounded bg-surface-hover overflow-hidden">
                        <Image
                          src={getProductImage(item.product.images)}
                          alt={item.name}
                          width={48}
                          height={48}
                          className="object-contain w-full h-full p-1"
                        />
                      </div>
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/products/${item.product.slug}`}
                        className="text-xs font-semibold text-gray-900 hover:text-brand transition-colors line-clamp-2"
                      >
                        {item.name}
                      </Link>
                      {item.variant && (
                        <p className="text-[10px] text-gray-400 mt-0.5">
                          {item.variant.name}: {item.variant.value}
                        </p>
                      )}
                      <p className="text-[10px] text-gray-400">
                        SKU: {item.sku}
                      </p>
                      <p className="text-xs text-gray-600 mt-0.5">
                        {formatPrice(Number(item.price), PKR_CURRENCY)} ×{' '}
                        {item.quantity}
                      </p>
                    </div>
                    <p className="text-xs font-bold text-brand flex-shrink-0">
                      {formatPrice(Number(item.total), PKR_CURRENCY)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Price breakdown */}
              <div className="border-t border-surface-border mt-3 pt-3 space-y-1.5 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal, PKR_CURRENCY)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>−{formatPrice(discount, PKR_CURRENCY)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span>
                    {shipping === 0
                      ? 'FREE'
                      : formatPrice(shipping, PKR_CURRENCY)}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-gray-900 text-sm pt-1 border-t border-surface-border">
                  <span>Total</span>
                  <span className="text-brand">
                    {formatPrice(total, PKR_CURRENCY)}
                  </span>
                </div>
              </div>
            </div>

            {/* Shipping address */}
            <div className="bg-white border border-surface-border rounded p-4">
              <h2 className="text-sm font-bold text-gray-900 border-b border-surface-border pb-2 mb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand" />
                Shipping Address
              </h2>
              <div className="text-xs text-gray-700 space-y-0.5">
                <p className="font-semibold">{address.fullName}</p>
                <p className="text-gray-500">{address.phone}</p>
                <p>{address.street}</p>
                <p>
                  {address.city}, {address.province}
                  {address.postalCode ? ` - ${address.postalCode}` : ''}
                </p>
                <p>{address.country}</p>
              </div>
            </div>

            {/* Payment info */}
            <div className="bg-white border border-surface-border rounded p-4">
              <h2 className="text-sm font-bold text-gray-900 border-b border-surface-border pb-2 mb-3 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-brand" />
                Payment
              </h2>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600">Method</span>
                  <span
                    className={`font-semibold px-1.5 py-0.5 rounded-sm border text-[9px] ${paymentMethod?.badgeClass ?? 'bg-gray-50 text-gray-700 border-gray-200'}`}
                  >
                    {paymentMethod?.label ?? order.paymentMethod}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600">Status</span>
                  <span
                    className={`font-semibold text-[10px] ${
                      order.paymentStatus === 'PAID'
                        ? 'text-green-600'
                        : order.paymentStatus === 'FAILED'
                        ? 'text-red-600'
                        : 'text-amber-600'
                    }`}
                  >
                    {order.paymentStatus}
                  </span>
                </div>

                {/* HBL pending — show bank details again */}
                {order.paymentMethod === 'HBL_TRANSFER' &&
                  order.paymentStatus === 'PENDING' && (
                    <div className="bg-blue-50 border border-blue-200 rounded p-3 mt-2 text-xs">
                      <p className="font-bold text-blue-900 mb-2">
                        Bank Transfer Details
                      </p>
                      <div className="space-y-1 text-blue-800">
                        <div className="flex justify-between">
                          <span className="text-blue-600">Account</span>
                          <span className="font-semibold">
                            {bankDetails.accountTitle}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-blue-600">Account #</span>
                          <span className="font-mono">
                            {bankDetails.accountNumber}
                          </span>
                        </div>
                        {bankDetails.iban && (
                          <div className="flex justify-between">
                            <span className="text-blue-600">IBAN</span>
                            <span className="font-mono text-[10px]">
                              {bankDetails.iban}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-blue-600">Bank</span>
                          <span className="font-semibold">
                            {bankDetails.bankName}
                          </span>
                        </div>
                      </div>
                      <div className="mt-2 pt-2 border-t border-blue-200">
                        <p className="text-blue-700 font-semibold">
                          Transfer amount:{' '}
                          {formatPrice(total, PKR_CURRENCY)}
                        </p>
                        <p className="text-[10px] text-blue-600 mt-0.5">
                          Include order #{order.orderNumber} in the description
                        </p>
                      </div>
                    </div>
                  )}
              </div>
            </div>
          </div>

          {/* Right column — status timeline */}
          <div className="w-full lg:w-[300px] flex-shrink-0">
            <div className="bg-white border border-surface-border rounded p-4 lg:sticky lg:top-4">
              <h2 className="text-sm font-bold text-gray-900 border-b border-surface-border pb-2 mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4 text-brand" />
                Order Timeline
              </h2>

              {order.trackingNumber && (
                <div className="mb-3 bg-brand-muted border border-brand-light rounded p-2.5 text-xs">
                  <p className="font-semibold text-brand mb-0.5 flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5" />
                    Tracking Number
                  </p>
                  <p className="font-mono text-gray-900">{order.trackingNumber}</p>
                </div>
              )}

              {/* Timeline entries */}
              <div className="space-y-0">
                {order.statusHistory.map((entry, i) => {
                  const entryStyle =
                    ORDER_STATUSES[entry.status as keyof typeof ORDER_STATUSES]
                  const isLast = i === order.statusHistory.length - 1

                  return (
                    <div key={entry.id} className="flex gap-3">
                      {/* Timeline dot + line */}
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-3 h-3 rounded-full flex-shrink-0 mt-0.5 border-2 ${
                            isLast
                              ? 'bg-brand border-brand'
                              : 'bg-white border-gray-300'
                          }`}
                        />
                        {!isLast && (
                          <div className="w-px flex-1 bg-gray-200 my-1 min-h-[16px]" />
                        )}
                      </div>

                      {/* Content */}
                      <div className={`pb-3 ${isLast ? '' : ''}`}>
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded-sm border ${entryStyle?.badgeClass ?? 'bg-gray-50 text-gray-700 border-gray-200'}`}
                          >
                            {entryStyle?.label ?? entry.status}
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-400">
                          {formatDateTime(entry.createdAt)}
                        </p>
                        {entry.note && (
                          <p className="text-[10px] text-gray-600 mt-0.5">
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