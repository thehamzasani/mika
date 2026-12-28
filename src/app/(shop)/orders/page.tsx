// src/app/(shop)/orders/page.tsx
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Package, ChevronRight } from 'lucide-react'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { formatDate, formatPrice } from '@/lib/utils'
import { ORDER_STATUSES, PAYMENT_METHODS } from '@/lib/constants'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'My Orders',
  description: 'Track and review your Mika orders.',
}

export const dynamic = 'force-dynamic'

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
    <main className="bg-cream">
      <div className="mx-auto max-w-container px-5 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <div className="mb-6 max-w-2xl">
          <p className="text-label-sm uppercase tracking-[0.12em] text-rose-deep">
            Your account
          </p>
          <h1 className="mt-1 font-display text-display-lg-mobile font-semibold text-plum sm:text-[40px] sm:leading-tight">
            My Orders
          </h1>
          <p className="mt-2 text-body-lg text-plum/75">
            Follow every twirl from our studio to your doorstep.
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-outline-variant bg-white px-6 py-16 text-center shadow-soft">
            <span className="flex size-16 items-center justify-center rounded-full bg-blush-tint text-rose-deep">
              <Package className="size-8" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-heading text-title-md font-semibold text-plum">
              No orders yet
            </h2>
            <p className="mt-1.5 max-w-sm text-body-md text-plum/70">
              Your orders will appear here after you make a purchase.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex items-center justify-center rounded-full bg-rose-deep px-6 py-3 text-label-lg text-white shadow-sm transition-colors duration-150 hover:bg-plum focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
            >
              Browse frocks
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {orders.map((order) => {
              const statusStyle =
                ORDER_STATUSES[order.status as keyof typeof ORDER_STATUSES]
              const paymentMethod =
                PAYMENT_METHODS[order.paymentMethod as keyof typeof PAYMENT_METHODS]

              return (
                <Link
                  key={order.id}
                  href={`/orders/${order.id}`}
                  className="group block rounded-2xl border border-outline-variant bg-white p-4 shadow-soft transition-all duration-150 hover:-translate-y-0.5 hover:border-blush hover:shadow-soft-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className="font-mono text-body-md font-bold text-plum">
                          {order.orderNumber}
                        </span>
                        <span className="text-body-sm text-plum/60">
                          {formatDate(order.createdAt)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                            statusStyle?.badgeClass ??
                            'border-outline-variant bg-cream text-plum'
                          }`}
                        >
                          {statusStyle?.label ?? order.status}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                            paymentMethod?.badgeClass ??
                            'border-outline-variant bg-cream text-plum'
                          }`}
                        >
                          {paymentMethod?.shortLabel ?? order.paymentMethod}
                        </span>
                        <span className="text-body-sm text-plum/60">
                          {order._count.items} item
                          {order._count.items !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-heading text-title-md font-semibold tabular-nums text-rose-deep">
                        {formatPrice(Number(order.total))}
                      </span>
                      <ChevronRight
                        className="size-5 text-outline transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-rose-deep"
                        aria-hidden="true"
                      />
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
