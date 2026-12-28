// src/components/checkout/OrderSummary.tsx
'use client'

import Image from 'next/image'
import { getProductImage, formatPrice } from '@/lib/utils'
import { PKR_CURRENCY } from '@/lib/constants'
import { useCurrencyStore } from '@/store/currencyStore'
import { useCartStore } from '@/store/cartStore'

interface OrderSummaryProps {
  shippingFee:    number
  isFreeDelivery: boolean
}

export function OrderSummary({ shippingFee, isFreeDelivery }: OrderSummaryProps) {
  const items          = useCartStore((s) => s.items)
  const subtotal       = useCartStore((s) => s.subtotal())
  const discountAmount = useCartStore((s) => s.discountAmount())
  const total          = useCartStore((s) => s.total())
  const appliedCoupon  = useCartStore((s) => s.appliedCoupon)
  const selected       = useCurrencyStore((s) => s.selected)

  const orderTotal = total + shippingFee

  return (
    <div className="bg-white border border-surface-border rounded p-4">
      <h3 className="text-sm font-bold text-gray-900 border-b border-surface-border pb-2 mb-3">
        Order Summary
      </h3>

      {/* Items */}
      <div className="space-y-3 mb-3">
        {items.map((item) => (
          <div
            key={`${item.productId}-${item.variantId ?? 'base'}`}
            className="flex items-start gap-2.5"
          >
            <div className="w-10 h-10 flex-shrink-0 border border-surface-border rounded bg-surface-hover overflow-hidden">
              <Image
                src={getProductImage(item.image ? [item.image] : [])}
                alt={item.name}
                width={40}
                height={40}
                className="object-contain w-full h-full p-0.5"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-semibold text-gray-900 leading-snug line-clamp-2">
                {item.name}
              </p>
              {item.variantLabel && (
                <p className="text-[9px] text-gray-400">{item.variantLabel}</p>
              )}
              <p className="text-[10px] text-gray-500 mt-0.5">
                Qty: {item.quantity}
              </p>
            </div>
            <p className="text-xs font-semibold text-brand flex-shrink-0">
              {formatPrice(item.priceSnapshot * item.quantity, selected)}
            </p>
          </div>
        ))}
      </div>

      {/* Totals */}
      <div className="border-t border-surface-border pt-3 space-y-1.5 text-xs">
        <div className="flex justify-between text-gray-600">
          <span>Subtotal</span>
          <span className="font-semibold">{formatPrice(subtotal, selected)}</span>
        </div>

        {appliedCoupon && discountAmount > 0 && (
          <div className="flex justify-between text-green-600">
            <span>
              Coupon{' '}
              <span className="font-mono bg-green-50 border border-green-200 px-1.5 py-0.5 rounded text-[9px]">
                {appliedCoupon.code}
              </span>
            </span>
            <span className="font-semibold">−{formatPrice(discountAmount, selected)}</span>
          </div>
        )}

        <div className="flex justify-between text-gray-600">
          <span>Shipping</span>
          <span className={isFreeDelivery ? 'text-green-600 font-semibold' : 'font-semibold'}>
            {isFreeDelivery ? 'FREE' : formatPrice(shippingFee, selected)}
          </span>
        </div>

        <div className="border-t border-surface-border pt-2">
          <div className="flex justify-between">
            <span className="font-bold text-gray-900 text-sm">Total</span>
            <div className="text-right">
              <p className="font-bold text-brand text-sm">
                {formatPrice(orderTotal, selected)}
              </p>
              {selected.code !== 'PKR' && (
                <p className="text-[9px] text-gray-400">
                  {formatPrice(orderTotal, PKR_CURRENCY)}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Currency note */}
        {selected.code !== 'PKR' && (
          <div className="mt-2 bg-yellow-50 border border-yellow-200 rounded p-2 text-[10px] text-amber-700">
            Displayed in {selected.code} for reference. Order will be recorded in PKR.
          </div>
        )}
      </div>
    </div>
  )
}