// src/app/api/admin/customers/route.ts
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
    const page   = Math.max(1, parseInt(searchParams.get('page')  ?? '1'))
    const limit  = Math.min(50, parseInt(searchParams.get('limit') ?? '20'))
    const search = searchParams.get('search') ?? ''
    const status = searchParams.get('status') ?? '' // 'active' | 'banned' | ''

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: Record<string, any> = { role: 'CUSTOMER' }
    if (status === 'active') where.isActive = true
    if (status === 'banned') where.isActive = false
    if (search) {
      where.OR = [
        { name:  { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
      ]
    }

    const [customers, total] = await Promise.all([
      db.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip:  (page - 1) * limit,
        take:  limit,
        select: {
          id:        true,
          name:      true,
          email:     true,
          phone:     true,
          isActive:  true,
          createdAt: true,
          _count:    { select: { orders: true } },
          orders:    {
            select: { total: true },
            where:  { status: { notIn: ['CANCELLED', 'REFUNDED'] } },
          },
        },
      }),
      db.user.count({ where }),
    ])

    const data = {
      customers: customers.map((c) => ({
        id:         c.id,
        name:       c.name ?? 'No name',
        email:      c.email,
        phone:      c.phone ?? '',
        isActive:   c.isActive,
        createdAt:  c.createdAt,
        orderCount: c._count.orders,
        totalSpent: c.orders.reduce((sum, o) => sum + Number(o.total), 0),
      })),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    }

    return NextResponse.json<ApiResponse<typeof data>>({ success: true, data })
  } catch (error) {
    console.error('[GET /api/admin/customers]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch customers' },
      { status: 500 }
    )
  }
}