// src/app/api/admin/stats/route.ts
import { NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

export const dynamic = 'force-dynamic'

export async function GET(): Promise<NextResponse> {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      )
    }

    const now = new Date()
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const startOfWeek  = new Date(startOfToday.getTime() - 6 * 86400000)
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const PAID_STATUSES: Prisma.OrderWhereInput['status'] = {
      in: ['DELIVERED', 'SHIPPED', 'PROCESSING', 'CONFIRMED'],
    }

    // ── Revenue aggregates ────────────────────────────────────────────────────
    const [todayRevenue, weekRevenue, monthRevenue] = await Promise.all([
      db.order.aggregate({
        where: { status: PAID_STATUSES, createdAt: { gte: startOfToday } },
        _sum: { total: true },
      }),
      db.order.aggregate({
        where: { status: PAID_STATUSES, createdAt: { gte: startOfWeek } },
        _sum: { total: true },
      }),
      db.order.aggregate({
        where: { status: PAID_STATUSES, createdAt: { gte: startOfMonth } },
        _sum: { total: true },
      }),
    ])

    // ── Order counts ──────────────────────────────────────────────────────────
    const [todayOrders, weekOrders, pendingOrders] = await Promise.all([
      db.order.count({ where: { createdAt: { gte: startOfToday } } }),
      db.order.count({ where: { createdAt: { gte: startOfWeek } } }),
      db.order.count({ where: { status: 'PENDING' } }),
    ])

    // ── Totals ────────────────────────────────────────────────────────────────
    const [totalProducts, totalCustomers] = await Promise.all([
      db.product.count({ where: { isActive: true } }),
      db.user.count({ where: { role: 'CUSTOMER', isActive: true } }),
    ])

    // ── Orders by status ──────────────────────────────────────────────────────
    const ordersByStatusRaw = await db.order.groupBy({
      by: ['status'],
      _count: { id: true },
      _sum:   { total: true },
    })

    const ordersByStatus = ordersByStatusRaw.map((s) => ({
      status:  s.status,
      count:   s._count.id,
      revenue: Number(s._sum.total ?? 0),
    }))

    // ── Revenue by day (last 30 days) ─────────────────────────────────────────
    const thirtyDaysAgo = new Date(startOfToday.getTime() - 29 * 86400000)

    type RevenueRow = { date: Date; revenue: string; orders: string }

    const revenueByDayRaw = await db.$queryRaw<RevenueRow[]>`
      SELECT
        DATE("createdAt")       AS date,
        SUM(total)::text        AS revenue,
        COUNT(*)::text          AS orders
      FROM "Order"
      WHERE
        "createdAt" >= ${thirtyDaysAgo}
        AND status NOT IN ('CANCELLED', 'PENDING', 'REFUNDED')
      GROUP BY DATE("createdAt")
      ORDER BY date ASC
    `

    const revenueByDay = revenueByDayRaw.map((r) => ({
      date:    new Date(r.date).toISOString().split('T')[0],
      revenue: parseFloat(r.revenue ?? '0'),
      orders:  parseInt(r.orders ?? '0', 10),
    }))

    // ── Top 5 products by ACTUAL OrderItem revenue ────────────────────────────
    const topProductsRaw = await db.orderItem.groupBy({
      by: ['productId'],
      where: {
        order: {
          status: PAID_STATUSES,
        },
      },
      _sum:     { quantity: true, total: true },
      orderBy:  { _sum: { total: 'desc' } },
      take:     5,
    })

    const topProductIds = topProductsRaw.map((p) => p.productId)

    const topProductDetails = await db.product.findMany({
      where:  { id: { in: topProductIds } },
      select: { id: true, name: true, images: true },
    })

    const topProducts = topProductsRaw.map((p) => {
      const detail = topProductDetails.find((d) => d.id === p.productId)
      return {
        id:      p.productId,
        name:    detail?.name ?? 'Unknown',
        sold:    Number(p._sum?.quantity ?? 0),
        revenue: Number(p._sum?.total ?? 0),
        image:   detail?.images?.[0] ?? '/images/placeholder.svg',
      }
    })

    // ── Recent 10 orders ──────────────────────────────────────────────────────
    const recentOrdersRaw = await db.order.findMany({
      orderBy: { createdAt: 'desc' },
      take:    10,
      select: {
        id:          true,
        orderNumber: true,
        total:       true,
        status:      true,
        createdAt:   true,
        user:        { select: { name: true, email: true } },
        guestEmail:  true,
      },
    })

    const recentOrders = recentOrdersRaw.map((o) => ({
      id:           o.id,
      orderNumber:  o.orderNumber,
      customerName: o.user?.name ?? o.guestEmail ?? 'Guest',
      total:        Number(o.total),
      status:       o.status,
      createdAt:    o.createdAt,
    }))

    const data = {
      todayRevenue:   Number(todayRevenue._sum?.total  ?? 0),
      weekRevenue:    Number(weekRevenue._sum?.total   ?? 0),
      monthRevenue:   Number(monthRevenue._sum?.total  ?? 0),
      todayOrders,
      weekOrders,
      pendingOrders,
      totalProducts,
      totalCustomers,
      ordersByStatus,
      revenueByDay,
      topProducts,
      recentOrders,
    }

    return NextResponse.json<ApiResponse<typeof data>>({
      success: true,
      data,
    })
  } catch (error) {
    console.error('[GET /api/admin/stats]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch stats' },
      { status: 500 }
    )
  }
}