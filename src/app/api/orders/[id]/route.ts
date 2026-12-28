// src/app/api/orders/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const session = await auth()
    const userId  = session?.user?.id ?? null

    const order = await db.order.findUnique({
      where: { id: params.id },
      include: {
        items: {
          select: {
            id:       true,
            name:     true,
            quantity: true,
            price:    true,
            total:    true,
            sku:      true,
          },
        },
        statusHistory: {
          orderBy: { createdAt: 'asc' },
        },
      },
    })

    if (!order) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Order not found' },
        { status: 404 }
      )
    }

    // Verify ownership — user can only view their own orders
    // Admin can view all (checked via session role)
    const isAdmin = session?.user?.role === 'ADMIN'
    if (!isAdmin && order.userId && order.userId !== userId) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      )
    }

    const data = {
      id:            order.id,
      orderNumber:   order.orderNumber,
      status:        order.status,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      subtotal:      Number(order.subtotal),
      discount:      Number(order.discount),
      shippingCost:  Number(order.shippingCost),
      total:         Number(order.total),
      createdAt:     order.createdAt,
      items:         order.items.map((i) => ({
        id:       i.id,
        name:     i.name,
        quantity: i.quantity,
        price:    Number(i.price),
        total:    Number(i.total),
      })),
      statusHistory: order.statusHistory,
    }

    return NextResponse.json<ApiResponse<typeof data>>({
      success: true,
      data,
    })
  } catch (error) {
    console.error('[GET /api/orders/[id]]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch order' },
      { status: 500 }
    )
  }
}