// src/app/api/admin/orders/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(request.url)
    const page          = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
    const limit         = Math.min(50, parseInt(searchParams.get('limit') ?? '20'))
    const search        = searchParams.get('search') ?? ''
    const status        = searchParams.get('status') ?? ''       // comma-separated
    const paymentMethod = searchParams.get('paymentMethod') ?? ''
    const paymentStatus = searchParams.get('paymentStatus') ?? ''
    const dateFrom      = searchParams.get('dateFrom') ?? ''
    const dateTo        = searchParams.get('dateTo') ?? ''
    const filter        = searchParams.get('filter') ?? ''       // quick filter

    // Build where clause
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: Record<string, any> = {}

    // Quick filter shortcuts
    if (filter === 'cod-pending') {
      where.paymentMethod = 'COD'
      where.codConfirmed  = false
      where.status        = { notIn: ['CANCELLED', 'REFUNDED', 'DELIVERED'] }
    } else if (filter === 'hbl-pending') {
      where.paymentMethod  = 'HBL_TRANSFER'
      where.paymentStatus  = 'PENDING'
    } else if (filter === 'shipped') {
      where.status = 'SHIPPED'
    } else if (filter === 'issues') {
      where.OR = [
        { status: 'CANCELLED' },
        { paymentStatus: 'FAILED' },
        { status: 'REFUNDED' },
      ]
    }

    // Manual filters (override quick filter if both present)
    if (status) {
      const statuses = status.split(',').filter(Boolean)
      if (statuses.length > 0) where.status = { in: statuses }
    }
    if (paymentMethod) where.paymentMethod = paymentMethod
    if (paymentStatus) where.paymentStatus = paymentStatus

    if (dateFrom || dateTo) {
      where.createdAt = {}
      if (dateFrom) where.createdAt.gte = new Date(dateFrom)
      if (dateTo)   where.createdAt.lte = new Date(dateTo + 'T23:59:59Z')
    }

    if (search) {
      where.OR = [
        { orderNumber:  { contains: search, mode: 'insensitive' } },
        { user:         { email: { contains: search, mode: 'insensitive' } } },
        { user:         { name:  { contains: search, mode: 'insensitive' } } },
        { guestEmail:   { contains: search, mode: 'insensitive' } },
      ]
    }

    const [orders, total] = await Promise.all([
      db.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip:  (page - 1) * limit,
        take:  limit,
        select: {
          id:            true,
          orderNumber:   true,
          status:        true,
          paymentMethod: true,
          paymentStatus: true,
          total:         true,
          subtotal:      true,
          createdAt:     true,
          codConfirmed:  true,
          guestEmail:    true,
          _count:        { select: { items: true } },
          user: {
            select: { id: true, name: true, email: true, phone: true },
          },
        },
      }),
      db.order.count({ where }),
    ])

    const data = {
      orders: orders.map((o) => ({
        id:            o.id,
        orderNumber:   o.orderNumber,
        status:        o.status,
        paymentMethod: o.paymentMethod,
        paymentStatus: o.paymentStatus,
        total:         Number(o.total),
        itemCount:     o._count.items,
        createdAt:     o.createdAt,
        codConfirmed:  o.codConfirmed,
        customerName:  o.user?.name ?? o.guestEmail ?? 'Guest',
        customerEmail: o.user?.email ?? o.guestEmail ?? '',
        userId:        o.user?.id ?? null,
      })),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    }

    return NextResponse.json<ApiResponse<typeof data>>({ success: true, data })
  } catch (error) {
    console.error('[GET /api/admin/orders]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch orders' },
      { status: 500 }
    )
  }
}