// src/app/api/admin/coupons/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { couponUpdateSchema } from '@/lib/validations/coupon'
import type { ApiResponse } from '@/types'

export const dynamic = 'force-dynamic'

// ── PATCH ────────────────────────────────────────────────────────────────────
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      )
    }

    const body   = await request.json()
    const parsed = couponUpdateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }

    const d = parsed.data

    // If code is being changed, check uniqueness
    if (d.code) {
      const existing = await db.coupon.findFirst({
        where: { code: d.code, NOT: { id: params.id } },
      })
      if (existing) {
        return NextResponse.json<ApiResponse<never>>(
          { success: false, error: `Code "${d.code}" is already used by another coupon` },
          { status: 409 }
        )
      }
    }

    const coupon = await db.coupon.update({
      where: { id: params.id },
      data: {
        ...(d.code           !== undefined ? { code: d.code }                           : {}),
        ...(d.type           !== undefined ? { type: d.type }                           : {}),
        ...(d.value          !== undefined ? { value: d.value }                         : {}),
        ...(d.minOrderAmount !== undefined ? { minOrderAmount: d.minOrderAmount }        : {}),
        ...(d.maxDiscount    !== undefined ? { maxDiscount: d.maxDiscount }              : {}),
        ...(d.usageLimit     !== undefined ? { usageLimit: d.usageLimit }               : {}),
        ...(d.expiresAt      !== undefined ? { expiresAt: d.expiresAt ? new Date(d.expiresAt) : null } : {}),
        ...(d.isActive       !== undefined ? { isActive: d.isActive }                   : {}),
      },
    })

    return NextResponse.json<ApiResponse<typeof coupon>>({ success: true, data: coupon })
  } catch (error) {
    console.error('[PATCH /api/admin/coupons/[id]]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to update coupon' },
      { status: 500 }
    )
  }
}

// ── DELETE — soft delete (isActive = false) ───────────────────────────────────
export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      )
    }

    // Soft delete — keep for usage history integrity
    await db.coupon.update({
      where: { id: params.id },
      data:  { isActive: false },
    })

    return NextResponse.json<ApiResponse<{ id: string }>>({
      success: true,
      data: { id: params.id },
    })
  } catch (error) {
    console.error('[DELETE /api/admin/coupons/[id]]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to delete coupon' },
      { status: 500 }
    )
  }
}