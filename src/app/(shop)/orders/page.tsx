// src/app/(shop)/orders/page.tsx
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Package, ChevronRight } from 'lucide-react'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { formatDate, formatPrice } from '@/lib/utils'
import { ORDER_STATUSES, PAYMENT_METHODS, PKR_CURRENCY } from '@/lib/constants'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'My Orders',
}

export default async function OrdersPage() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login?callbackUrl=/orders')
  }

  const orders = await db.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { items: true } },
    },
  })

  return (
    <main className="bg-surface-page min-h-screen pb-16 md:pb-0">
      <div className="max-w-screen-xl mx-auto px-3 md:px-6 lg:px-8 py-4">
        {/* Header */}
        <div className="flex items-center gap-2 mb-4">
          <Package className="w-5 h-5 text-brand" />
          <h1 className="text-lg font-bold text-gray-900">My Orders</h1>
        </div>

        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-white border border-surface-border rounded p-6">
            <Package className="w-12 h-12 text-gray-200 mb-3" />
            <p className="text-sm font-semibold text-gray-700 mb-1">No orders yet</p>
            <p className="text-xs text-gray-400 mb-4">
              Your orders will appear here after you make a purchase.
            </p>
            <Link
              href="/products"
              className="bg-brand hover:bg-brand-dark text-white font-semibold text-sm px-4 py-2 rounded-sm transition-colors"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {orders.map((order) => {
              const statusStyle =
                ORDER_STATUSES[order.status as keyof typeof ORDER_STATUSES]
              const paymentMethod =
                PAYMENT_METHODS[order.paymentMethod as keyof typeof PAYMENT_METHODS]

              return (
                <Link
                  key={order.id}
                  href={`/orders/${order.id}`}
                  className="block bg-white border border-surface-border rounded p-3 hover:border-brand transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      {/* Order number + date */}
                      <div className="flex items-center gap-2 flex-wrap mb-2">
                        <span className="font-mono text-xs font-bold text-gray-900">
                          {order.orderNumber}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {formatDate(order.createdAt)}
                        </span>
                      </div>

                      {/* Badges */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {/* Status badge */}
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded-sm border ${statusStyle?.badgeClass ?? 'bg-gray-50 text-gray-700 border-gray-200'}`}
                        >
                          {statusStyle?.label ?? order.status}
                        </span>

                        {/* Payment method badge */}
                        <span
                          className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-sm border ${paymentMethod?.badgeClass ?? 'bg-gray-50 text-gray-700 border-gray-200'}`}
                        >
                          {paymentMethod?.shortLabel ?? order.paymentMethod}
                        </span>

                        {/* Item count */}
                        <span className="text-[10px] text-gray-400">
                          {order._count.items} item{order._count.items !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      {/* Total */}
                      <div className="text-right">
                        <p className="text-sm font-bold text-brand">
                          {formatPrice(Number(order.total), PKR_CURRENCY)}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-300" />
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}