// src/components/cart/CartDrawer.tsx
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { X, ShoppingBag, Loader2, Tag } from 'lucide-react'
import { toast } from 'sonner'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { useUiStore } from '@/store/uiStore'
import { useCartStore } from '@/store/cartStore'
import { CartItem } from './CartItem'
import { CartSummary } from './CartSummary'

export function CartDrawer() {
  const { data: session } = useSession()
  const router = useRouter()

  const isOpen            = useUiStore((s) => s.isCartOpen)
  const closeCart         = useUiStore((s) => s.closeCart)

  const items               = useCartStore((s) => s.items)
  const itemCount           = useCartStore((s) => s.itemCount())
  const subtotal            = useCartStore((s) => s.subtotal())
  const setAppliedCoupon    = useCartStore((s) => s.setAppliedCoupon)
  const removeAppliedCoupon = useCartStore((s) => s.removeAppliedCoupon)
  const appliedCoupon       = useCartStore((s) => s.appliedCoupon)

  const [mounted, setMounted]             = useState(false)
  const [couponCode, setCouponCode]       = useState('')
  const [couponLoading, setCouponLoading] = useState(false)
  const [freeThreshold, setFreeThreshold] = useState(5000)


  const [freeEnabled, setFreeEnabled] = useState(true)

  useEffect(() => { setMounted(true) }, [])

  useEffect(() => {
    if (!isOpen) return
    fetch(`/api/delivery/calculate?province=Punjab&subtotal=0`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.data.freeThreshold) {
          setFreeThreshold(d.data.freeThreshold)
          setFreeEnabled(d.data.freeEnabled)
        }
      })
      .catch(() => {})
  }, [isOpen])

  async function handleApplyCoupon() {
    const code = couponCode.trim().toUpperCase()
    if (!code) return
    setCouponLoading(true)
    try {
      const res = await fetch('/api/coupons/validate', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ code, orderTotal: subtotal }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setAppliedCoupon({
          code:           data.data.couponCode,
          discountType:   data.data.discountType,
          discountAmount: data.data.discount,
          message:        data.data.message,
        })
        toast.success(data.data.message)
        setCouponCode('')
      } else {
        toast.error(data.error ?? 'Invalid coupon code')
      }
    } catch {
      toast.error('Failed to validate coupon')
    } finally {
      setCouponLoading(false)
    }
  }

  function handleCheckout() {
    closeCart()
    if (!session?.user) {
      router.push('/login?callbackUrl=/checkout')
    } else {
      router.push('/checkout')
    }
  }

  const displayCount = mounted ? itemCount : 0

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && closeCart()}>
      <SheetContent
        side="right"
        className="w-full sm:w-[380px] p-0 flex flex-col bg-white"
        style={{ maxWidth: '100vw' }}
      >
        <SheetHeader className="flex flex-row items-center justify-between px-4 h-12 border-b border-surface-border flex-shrink-0">
          <SheetTitle className="text-sm font-bold text-gray-900">
            My Cart{' '}
            {displayCount > 0 && (
              <span className="text-brand">({displayCount})</span>
            )}
          </SheetTitle>
          <button
            onClick={closeCart}
            className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors rounded-sm"
            aria-label="Close cart"
          >
            <X className="w-4 h-4" />
          </button>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4">
          {!mounted || items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-12 text-center">
              <ShoppingBag className="w-12 h-12 text-gray-200 mb-3" />
              <p className="text-sm font-semibold text-gray-600 mb-1">
                Your cart is empty
              </p>
              <p className="text-xs text-gray-400 mb-5">
                Add products to get started
              </p>
              <button
                onClick={closeCart}
                className="text-xs font-semibold text-brand hover:text-brand-dark underline underline-offset-2 transition-colors"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div>
              {items.map((item) => (
                <CartItem
                  key={`${item.productId}-${item.variantId ?? 'base'}`}
                  item={item}
                />
              ))}
            </div>
          )}
        </div>

        {mounted && items.length > 0 && (
          <div className="flex-shrink-0 border-t border-surface-border px-4 pt-3 pb-4 space-y-3 bg-white">
            <div>
              {appliedCoupon ? (
                <div className="flex items-center justify-between text-xs bg-green-50 border border-green-200 rounded px-3 py-2">
                  <div className="flex items-center gap-1.5 text-green-700">
                    <Tag className="w-3 h-3" />
                    <span className="font-mono font-semibold">{appliedCoupon.code}</span>
                    <span className="text-green-600">applied</span>
                  </div>
                  <button
                    onClick={() => { removeAppliedCoupon(); toast.success('Coupon removed') }}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === 'Enter' && handleApplyCoupon()}
                    placeholder="Coupon code"
                    className="flex-1 border border-surface-border rounded-sm px-2.5 py-1.5 text-xs focus:outline-none focus:border-brand placeholder:text-gray-400 uppercase"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    disabled={!couponCode.trim() || couponLoading}
                    className="flex items-center gap-1.5 bg-brand hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold px-3 py-1.5 rounded-sm transition-colors"
                  >
                    {couponLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Apply'}
                  </button>
                </div>
              )}
            </div>

            <CartSummary freeThreshold={freeThreshold} freeEnabled={freeEnabled} />

            <div className="space-y-2">
              <button
                onClick={handleCheckout}
                className="w-full bg-brand hover:bg-brand-dark text-white font-semibold text-sm py-2.5 rounded-sm transition-colors"
              >
                Proceed to Checkout
              </button>
              <button
                onClick={closeCart}
                className="w-full text-brand text-xs font-semibold py-1.5 hover:bg-brand-muted rounded-sm transition-colors"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}