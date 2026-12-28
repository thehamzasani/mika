// src/app/(shop)/checkout/success/page.tsx
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { CheckCircle, Package, Home, AlertCircle, Loader2 } from 'lucide-react'
import { useCartStore } from '@/store/cartStore'
import { formatPrice } from '@/lib/utils'
import { PKR_CURRENCY } from '@/lib/constants'
import { ORDER_STATUSES, PAYMENT_METHODS } from '@/lib/constants'

interface OrderData {
  id:           string
  orderNumber:  string
  status:       string
  paymentMethod: string
  paymentStatus: string
  subtotal:     number
  discount:     number
  shippingCost: number
  total:        number
  items: {
    id:       string
    name:     string
    quantity: number
    price:    number
    total:    number
  }[]
  createdAt: string
}

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams()
  const orderId      = searchParams.get('orderId')
  const error        = searchParams.get('error')

  const clearCart = useCartStore((s) => s.clearCart)

  const [order, setOrder]     = useState<OrderData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    clearCart()
  }, [clearCart])

  useEffect(() => {
    if (!orderId) {
      setLoading(false)
      return
    }

    fetch(`/api/orders/${orderId}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setOrder(d.data)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [orderId])

  if (loading) {
    return (
      <main className="bg-surface-page min-h-screen pb-16 md:pb-0 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-brand" />
      </main>
    )
  }

  if (error === 'payment_failed') {
    return (
      <main className="bg-surface-page min-h-screen pb-16 md:pb-0 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white border border-surface-border rounded p-6 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h1 className="text-base font-bold text-gray-900 mb-2">Payment Failed</h1>
          <p className="text-xs text-gray-500 mb-4">
            Your payment could not be processed. Your order has been saved — you can try again from your orders page.
          </p>
          <div className="flex gap-2">
            <Link
              href="/orders"
              className="flex-1 border border-brand text-brand font-semibold text-sm py-2 rounded-sm hover:bg-brand-muted transition-colors text-center"
            >
              My Orders
            </Link>
            <Link
              href="/checkout"
              className="flex-1 bg-brand text-white font-semibold text-sm py-2 rounded-sm hover:bg-brand-dark transition-colors text-center"
            >
              Try Again
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="bg-surface-page min-h-screen pb-16 md:pb-0">
      <div className="max-w-lg mx-auto px-4 py-8">
        {/* Success header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <CheckCircle className="w-9 h-9 text-green-600" />
          </div>
          <h1 className="text-lg font-bold text-gray-900 mb-1">Order Placed!</h1>
          {order && (
            <p className="text-xs text-gray-500">
              Order number:{' '}
              <span className="font-mono font-bold text-brand">{order.orderNumber}</span>
            </p>
          )}
        </div>

        {order && (
          <div className="space-y-3">
            {/* Payment method message */}
            <div className="bg-white border border-surface-border rounded p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">
                  {PAYMENT_METHODS[order.paymentMethod as keyof typeof PAYMENT_METHODS]?.icon ?? '💳'}
                </span>
                <p className="text-xs font-semibold text-gray-900">
                  {PAYMENT_METHODS[order.paymentMethod as keyof typeof PAYMENT_METHODS]?.label ?? order.paymentMethod}
                </p>
              </div>

              {order.paymentMethod === 'COD' && (
                <p className="text-xs text-gray-600">
                  Our team will call you to confirm your order before dispatch.
                  Please keep your phone available and have the exact amount ready.
                </p>
              )}
              {order.paymentMethod === 'HBL_TRANSFER' && (
                <p className="text-xs text-gray-600">
                  We have received your payment proof. Our team will verify and confirm
                  your order within 1–2 business hours.
                </p>
              )}
              {order.paymentMethod === 'JAZZCASH' && (
                <p className="text-xs text-gray-600">
                  {order.paymentStatus === 'PAID'
                    ? 'Payment confirmed. Your order is being processed.'
                    : 'Your order is pending payment confirmation.'}
                </p>
              )}
              {order.paymentMethod === 'EASYPAISA' && (
                <p className="text-xs text-gray-600">
                  {order.paymentStatus === 'PAID'
                    ? 'Payment confirmed. Your order is being processed.'
                    : 'Your order is pending payment confirmation.'}
                </p>
              )}
            </div>

            {/* Order items */}
            <div className="bg-white border border-surface-border rounded p-4">
              <h3 className="text-xs font-bold text-gray-900 mb-3">
                Items Ordered ({order.items.length})
              </h3>
              <div className="space-y-2">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-xs">
                    <span className="text-gray-700">
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-semibold text-gray-900">
                      {formatPrice(item.total, PKR_CURRENCY)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="border-t border-surface-border mt-3 pt-2 space-y-1 text-xs">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span>
                  <span>{formatPrice(order.subtotal, PKR_CURRENCY)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>−{formatPrice(order.discount, PKR_CURRENCY)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-500">
                  <span>Shipping</span>
                  <span>
                    {order.shippingCost === 0
                      ? 'FREE'
                      : formatPrice(order.shippingCost, PKR_CURRENCY)}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-gray-900 text-sm pt-1 border-t border-surface-border">
                  <span>Total</span>
                  <span className="text-brand">{formatPrice(order.total, PKR_CURRENCY)}</span>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex gap-2">
              <Link
                href={`/orders/${order.id}`}
                className="flex-1 flex items-center justify-center gap-1.5 border border-brand text-brand font-semibold text-sm py-2.5 rounded-sm hover:bg-brand-muted transition-colors"
              >
                <Package className="w-4 h-4" />
                Track Order
              </Link>
              <Link
                href="/products"
                className="flex-1 flex items-center justify-center gap-1.5 bg-brand text-white font-semibold text-sm py-2.5 rounded-sm hover:bg-brand-dark transition-colors"
              >
                <Home className="w-4 h-4" />
                Continue Shopping
              </Link>
            </div>
          </div>
        )}

        {!order && !loading && (
          <div className="bg-white border border-surface-border rounded p-6 text-center">
            <Package className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-600 mb-4">
              Your order was placed successfully but we could not load the details.
            </p>
            <Link href="/orders" className="text-brand font-semibold text-sm hover:underline">
              View My Orders →
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}