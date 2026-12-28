// src/app/api/cart/merge/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'
import { brand } from '@/config/brand'

const SESSION_COOKIE = brand.storageKeys.session

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const userId    = session.user.id
    const sessionId = request.cookies.get(SESSION_COOKIE)?.value

    if (!sessionId) {
      // No guest cart to merge
      return NextResponse.json<ApiResponse<{ merged: false }>>({
        success: true,
        data: { merged: false },
      })
    }

    const [guestCart, userCart] = await Promise.all([
      db.cart.findUnique({
        where:   { sessionId },
        include: {
          items: {
            include: {
              product: { select: { stock: true } },
              variant: { select: { stock: true } },
            },
          },
        },
      }),
      db.cart.upsert({
        where:  { userId },
        update: {},
        create: { userId },
        include: {
          items: {
            select: { productId: true, variantId: true, quantity: true, id: true },
          },
        },
      }),
    ])

    if (!guestCart || guestCart.items.length === 0) {
      return NextResponse.json<ApiResponse<{ merged: false }>>({
        success: true,
        data: { merged: false },
      })
    }

    // Merge each guest item into user cart
    await db.$transaction(async (tx) => {
      for (const guestItem of guestCart.items) {
        const availableStock = guestItem.variant
          ? guestItem.variant.stock
          : guestItem.product.stock

        // Check if user cart already has this product+variant
        const existing = userCart.items.find(
          (i) =>
            i.productId === guestItem.productId &&
            i.variantId === guestItem.variantId
        )

        if (existing) {
          const newQty = Math.min(
            existing.quantity + guestItem.quantity,
            availableStock
          )
          await tx.cartItem.update({
            where: { id: existing.id },
            data:  { quantity: newQty },
          })
        } else {
          const cappedQty = Math.min(guestItem.quantity, availableStock)
          if (cappedQty > 0) {
            await tx.cartItem.create({
              data: {
                cartId:        userCart.id,
                productId:     guestItem.productId,
                variantId:     guestItem.variantId,
                quantity:      cappedQty,
                priceSnapshot: guestItem.priceSnapshot,
              },
            })
          }
        }
      }

      // Delete guest cart entirely
      await tx.cart.delete({ where: { id: guestCart.id } })
    })

    const response = NextResponse.json<ApiResponse<{ merged: true }>>({
      success: true,
      data: { merged: true },
    })

    // Clear guest session cookie
    response.cookies.set(SESSION_COOKIE, '', {
      httpOnly: true,
      sameSite: 'lax',
      maxAge:   0,
      path:     '/',
    })

    return response
  } catch (error) {
    console.error('[POST /api/cart/merge]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to merge cart' },
      { status: 500 }
    )
  }
}