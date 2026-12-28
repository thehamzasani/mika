// src/app/api/admin/coupons/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { couponCreateSchema } from '@/lib/validations/coupon'
import type { ApiResponse } from '@/types'

export const dynamic = 'force-dynamic'

// ── GET — paginated list ─────────────────────────────────────────────────────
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
    const page   = Math.max(1, parseInt(searchParams.get('page')   ?? '1'))
    const limit  = Math.min(50, parseInt(searchParams.get('limit')  ?? '20'))
    const search = searchParams.get('search') ?? ''
    const active = searchParams.get('active') ?? '' // 'true' | 'false' | ''

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: Record<string, any> = {}
    if (search) {
      where.code = { contains: search.toUpperCase(), mode: 'insensitive' }
    }
    if (active === 'true')  where.isActive = true
    if (active === 'false') where.isActive = false

    const [coupons, total] = await Promise.all([
      db.coupon.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip:  (page - 1) * limit,
        take:  limit,
        include: {
          _count: { select: { usages: true } },
        },
      }),
      db.coupon.count({ where }),
    ])

    const data = {
      coupons: coupons.map((c) => ({
        id:             c.id,
        code:           c.code,
        type:           c.type,
        value:          Number(c.value),
        minOrderAmount: c.minOrderAmount ? Number(c.minOrderAmount) : null,
        maxDiscount:    c.maxDiscount    ? Number(c.maxDiscount)    : null,
        usageLimit:     c.usageLimit,
        usedCount:      c._count.usages,
        isActive:       c.isActive,
        expiresAt:      c.expiresAt,
        createdAt:      c.createdAt,
      })),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    }

    return NextResponse.json<ApiResponse<typeof data>>({ success: true, data })
  } catch (error) {
    console.error('[GET /api/admin/coupons]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch coupons' },
      { status: 500 }
    )
  }
}

// ── POST — create ────────────────────────────────────────────────────────────
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      )
    }

    const body   = await request.json()
    const parsed = couponCreateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }

    const d = parsed.data

    // Check unique code
    const existing = await db.coupon.findUnique({ where: { code: d.code } })
    if (existing) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: `Coupon code "${d.code}" already exists` },
        { status: 409 }
      )
    }

    const coupon = await db.coupon.create({
      data: {
        code:           d.code,
        type:           d.type,
        value:          d.value,
        minOrderAmount: d.minOrderAmount ?? null,
        maxDiscount:    d.maxDiscount    ?? null,
        usageLimit:     d.usageLimit     ?? null,
        expiresAt:      d.expiresAt      ? new Date(d.expiresAt) : null,
        isActive:       d.isActive,
      },
    })

    return NextResponse.json<ApiResponse<typeof coupon>>(
      { success: true, data: coupon },
      { status: 201 }
    )
  } catch (error) {
    console.error('[POST /api/admin/coupons]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to create coupon' },
      { status: 500 }
    )
  }
}