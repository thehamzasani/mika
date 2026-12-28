// src/components/checkout/OrderSummary.tsx
'use client'

import Image from 'next/image'
import Link from 'next/link'
import { formatPrice, getProductImage } from '@/lib/utils'
import { useCartStore } from '@/store/cartStore'

interface OrderSummaryProps {
  shippingFee: number
  isFreeDelivery: boolean
  deliveryKnown?: boolean
  children?: React.ReactNode
}

/**
 * Sticky order summary used on the checkout page. PKR only, Mika palette.
 */
export function OrderSummary({
  shippingFee,
  isFreeDelivery,
  deliveryKnown = true,
  children,
}: OrderSummaryProps) {
  const items = useCartStore((s) => s.items)
  const subtotal = useCartStore((s) => s.subtotal())
  const discountAmount = useCartStore((s) => s.discountAmount())
  const total = useCartStore((s) => s.total())
  const appliedCoupon = useCartStore((s) => s.appliedCoupon)

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const orderTotal = total + (deliveryKnown ? shippingFee : 0)

  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-blush-tint/65 p-5 sm:gap-5 sm:p-7">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-heading text-headline-md font-semibold text-plum">
          Order Summary
        </h2>
        <Link
          href="/bag"
          className="rounded-sm text-body-md font-semibold text-rose-deep transition-colors hover:text-plum hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Edit bag
        </Link>
      </div>

      {/* Items */}
      <div className="flex flex-col divide-y divide-rose-deep/15">
        {items.map((item) => (
          <div
            key={`${item.productId}-${item.variantId ?? 'base'}`}
            className="flex items-center gap-3.5 py-3.5 first:pt-1"
          >
            <div className="relative aspect-[3/4] w-14 shrink-0 overflow-hidden rounded-xl bg-blush-tint sm:w-16">
              <Image
                src={getProductImage(item.image ? [item.image] : [])}
                alt={item.name}
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-title-sm text-plum">
                {item.name}
              </p>
              <p className="mt-0.5 text-body-sm text-plum/80">
                {item.variantLabel ? `${item.variantLabel} · ` : ''}Qty{' '}
                {item.quantity}
              </p>
            </div>
            <span className="shrink-0 text-title-sm tabular-nums text-plum">
              {formatPrice(item.priceSnapshot * item.quantity)}
            </span>
          </div>
        ))}
      </div>

      {/* Totals */}
      <div className="flex flex-col gap-2.5 border-t border-rose-deep/15 pt-4 text-body-md text-plum/90">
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
          <span>Delivery Charge</span>
          {!deliveryKnown ? (
            <span className="text-body-sm text-plum/70">
              Select your province
            </span>
          ) : isFreeDelivery || shippingFee === 0 ? (
            <span className="font-semibold text-mint-foreground">Free</span>
          ) : (
            <span className="font-semibold tabular-nums text-plum">
              {formatPrice(shippingFee)}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-baseline justify-between border-t border-rose-deep/20 pt-4">
        <span className="font-heading text-title-md text-plum">
          Total Payable
        </span>
        <span className="font-heading text-headline-md font-semibold tabular-nums text-rose-deep">
          {formatPrice(orderTotal)}
        </span>
      </div>

      {children}
    </div>
  )
}
