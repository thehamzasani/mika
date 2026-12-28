// src/app/api/coupons/validate/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { couponValidateSchema } from '@/lib/validations/coupon'
import type { ApiResponse } from '@/types'

interface CouponValidationResult {
  discount: number
  discountType: 'PERCENTAGE' | 'FIXED'
  couponCode: string
  message: string
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await auth()
    const userId  = session?.user?.id ?? null

    const body   = await request.json() as unknown
    const parsed = couponValidateSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.errors[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }

    const { code, orderTotal } = parsed.data

    const coupon = await db.coupon.findUnique({
      where:   { code },
      include: {
        usages: userId
          ? { where: { userId }, select: { id: true } }
          : false,
        _count: { select: { usages: true } },
      },
    })

    // Coupon not found
    if (!coupon) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Invalid coupon code' },
        { status: 404 }
      )
    }

    // Not active
    if (!coupon.isActive) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'This coupon is no longer active' },
        { status: 400 }
      )
    }

    // Expired
    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'This coupon has expired' },
        { status: 400 }
      )
    }

    // Min order amount
    if (coupon.minOrderAmount && orderTotal < Number(coupon.minOrderAmount)) {
      return NextResponse.json<ApiResponse<never>>(
        {
          success: false,
          error: `Minimum order amount for this coupon is Rs. ${Number(coupon.minOrderAmount).toLocaleString('en-PK')}`,
        },
        { status: 400 }
      )
    }

    // Usage limit
    if (coupon.usageLimit && coupon._count.usages >= coupon.usageLimit) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'This coupon has reached its usage limit' },
        { status: 400 }
      )
    }

    // User already used it
    if (userId && Array.isArray(coupon.usages) && coupon.usages.length > 0) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'You have already used this coupon' },
        { status: 400 }
      )
    }

    // Calculate discount
    let discountAmount = 0
    const couponValue  = Number(coupon.value)

    if (coupon.type === 'PERCENTAGE') {
      discountAmount = (orderTotal * couponValue) / 100
      if (coupon.maxDiscount) {
        discountAmount = Math.min(discountAmount, Number(coupon.maxDiscount))
      }
    } else {
      // FIXED
      discountAmount = Math.min(couponValue, orderTotal)
    }

    discountAmount = Math.round(discountAmount * 100) / 100

    const message =
      coupon.type === 'PERCENTAGE'
        ? `${couponValue}% off applied${coupon.maxDiscount ? ` (max Rs. ${Number(coupon.maxDiscount).toLocaleString('en-PK')})` : ''}`
        : `Rs. ${discountAmount.toLocaleString('en-PK')} off applied`

    const result: CouponValidationResult = {
      discount:     discountAmount,
      discountType: coupon.type,
      couponCode:   coupon.code,
      message,
    }

    return NextResponse.json<ApiResponse<CouponValidationResult>>({
      success: true,
      data:    result,
    })
  } catch (error) {
    console.error('[POST /api/coupons/validate]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to validate coupon' },
      { status: 500 }
    )
  }
}