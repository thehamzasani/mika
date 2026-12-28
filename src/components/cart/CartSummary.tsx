// src/components/cart/CartSummary.tsx
'use client'

import { useEffect, useState } from 'react'
import { useCartStore } from '@/store/cartStore'
import { useCurrencyStore } from '@/store/currencyStore'
import { formatPrice } from '@/lib/utils'
import { PKR_CURRENCY } from '@/lib/constants'

interface CartSummaryProps {
  freeThreshold?: number
  freeEnabled?: boolean
}

export function CartSummary({ freeThreshold = 5000, freeEnabled }: CartSummaryProps) {
  const [mounted, setMounted] = useState(false)

  const subtotal = useCartStore((s) => s.subtotal())
  const discountAmount = useCartStore((s) => s.discountAmount())
  const total = useCartStore((s) => s.total())
  const appliedCoupon = useCartStore((s) => s.appliedCoupon)
  const removeAppliedCoupon = useCartStore((s) => s.removeAppliedCoupon)
  const selected = useCurrencyStore((s) => s.selected)

  useEffect(() => { setMounted(true) }, [])

  if (!mounted) return null

  const isFree = freeEnabled ? subtotal >= freeThreshold : false
  const remaining = freeEnabled ? Math.max(0, freeThreshold - subtotal) : 0
  const progress = freeEnabled ? Math.min((subtotal / freeThreshold) * 100, 100) : 0

  return (
    <div className="space-y-2.5">
      {/* Free delivery progress */}
      {/* Free delivery progress */}
      {freeEnabled && (
        !isFree ? (
          <div className="px-0.5">
            <div className="flex justify-between text-[10px] text-gray-500 mb-1">
              <span>
                Add <strong className="text-brand">{formatPrice(remaining, PKR_CURRENCY)}</strong> for free delivery
              </span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="h-1.5 bg-surface-border rounded-full overflow-hidden">
              <div
                className="h-full bg-brand rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="text-[10px] text-green-600 font-semibold text-center py-1 bg-green-50 rounded">
            ✓ Your order qualifies for FREE delivery!
          </div>
        )
      )}

      {/* Price rows */}
      <div className="space-y-1.5 text-xs">
        {/* Subtotal */}
        <div className="flex justify-between text-gray-600">
          <span>Subtotal</span>
          <span className="font-semibold">{formatPrice(subtotal, selected)}</span>
        </div>

        {/* Coupon */}
        {appliedCoupon && (
          <div className="flex items-center justify-between text-green-600">
            <div className="flex items-center gap-1.5">
              <span>Coupon</span>
              <span className="font-mono text-[10px] bg-green-50 border border-green-200 px-1.5 py-0.5 rounded">
                {appliedCoupon.code}
              </span>
              <button
                onClick={removeAppliedCoupon}
                className="text-gray-400 hover:text-red-500 transition-colors text-[10px] underline"
                aria-label="Remove coupon"
              >
                remove
              </button>
            </div>
            <span className="font-semibold">
              −{formatPrice(discountAmount, selected)}
            </span>
          </div>
        )}

        {/* Shipping */}
        <div className="flex justify-between text-gray-600">
          <span>Shipping</span>
          <span className={isFree ? 'text-green-600 font-semibold' : 'text-gray-400 text-[10px] self-end pb-0.5'}>
            {freeEnabled && isFree ? 'FREE' : 'Calculated at checkout'}
          </span>
        </div>

        {/* Divider */}
        <div className="border-t border-surface-border pt-1.5">
          <div className="flex justify-between">
            <span className="font-bold text-gray-900 text-sm">Total</span>
            <div className="text-right">
              <p className="font-bold text-brand text-sm">
                {formatPrice(total, selected)}
              </p>
              {selected.code !== 'PKR' && (
                <p className="text-[9px] text-gray-400">
                  {formatPrice(total, PKR_CURRENCY)}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}