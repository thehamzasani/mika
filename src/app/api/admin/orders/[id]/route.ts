// src/app/api/admin/orders/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { orderUpdateSchema } from '@/lib/validations/order'
import type { ApiResponse } from '@/types'

export const dynamic = 'force-dynamic'

// ─── GET single order ─────────────────────────────────────────────────────────
export async function GET(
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

    const order = await db.order.findUnique({
      where: { id: params.id },
      include: {
        user: {
          select: {
            id: true, name: true, email: true, phone: true, createdAt: true,
          },
        },
        items: {
          include: {
            product: { select: { id: true, name: true, slug: true, images: true } },
            variant: {
              select: {
                name: true,
                value: true,
                color: { select: { name: true } },
                size: { select: { label: true } },
              },
            },
          },
        },
        statusHistory: {
          orderBy: { createdAt: 'asc' },
        },
        couponUsages: {
          include: { coupon: { select: { code: true, type: true, value: true } } },
        },
      },
    })

    if (!order) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Order not found' },
        { status: 404 }
      )
    }

    return NextResponse.json<ApiResponse<typeof order>>({ success: true, data: order })
  } catch (error) {
    console.error('[GET /api/admin/orders/[id]]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch order' },
      { status: 500 }
    )
  }
}

// ─── PATCH update order ───────────────────────────────────────────────────────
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

    const body = await request.json()
    const parsed = orderUpdateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }

    const { status, trackingNumber, notes, paymentStatus, adminNote } = parsed.data

    const updatedOrder = await db.$transaction(async (tx) => {
      // Fetch current order state
      const current = await tx.order.findUnique({
        where:   { id: params.id },
        include: { items: true, user: { select: { email: true, name: true } } },
      })
      if (!current) throw new Error('Order not found')

      // ── Stock restoration on CANCELLED ────────────────────────────────────
      if (status === 'CANCELLED' && current.status !== 'CANCELLED') {
        for (const item of current.items) {
          if (item.variantId) {
            await tx.productVariant.update({
              where: { id: item.variantId },
              data:  { stock: { increment: item.quantity } },
            })
          }
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stock: { increment: item.quantity },
              sold:  { decrement: item.quantity },
            },
          })
        }
      }

      // ── COD confirmation ──────────────────────────────────────────────────
      const codUpdate =
        paymentStatus === 'PAID' && current.paymentMethod === 'COD'
          ? {
              codConfirmed:  true,
              codConfirmedAt: new Date(),
              codConfirmedBy: session.user.id,
            }
          : {}

      // ── Update order ──────────────────────────────────────────────────────
      const order = await tx.order.update({
        where: { id: params.id },
        data: {
          ...(status         ? { status }         : {}),
          ...(trackingNumber !== undefined ? { trackingNumber } : {}),
          ...(notes          !== undefined ? { notes }          : {}),
          ...(paymentStatus  ? { paymentStatus }  : {}),
          // Auto-confirm COD when payment marked paid
          ...(paymentStatus === 'PAID' && current.paymentMethod === 'COD'
            ? { status: 'CONFIRMED' }
            : {}),
          ...codUpdate,
        },
      })

      // ── Add status history entry ──────────────────────────────────────────
      if (status) {
        await tx.orderStatusHistory.create({
          data: {
            orderId:   params.id,
            status:    status as never,
            note:      adminNote ?? notes ?? null,
            createdBy: session.user.id,
          },
        })
      }

      return order
    })

    // ── Send emails (outside transaction so failure doesn't roll back) ─────
    if (status === 'SHIPPED' || status === 'DELIVERED' || status === 'CANCELLED') {
      try {
        // Import email functions lazily to avoid circular deps
        const { sendOrderShipped, sendOrderDelivered, sendOrderCancelled } = await import('@/lib/emails')
        const fullOrder = await db.order.findUnique({
          where:   { id: params.id },
          include: {
            user:  { select: { email: true, name: true } },
            items: { include: { product: { select: { name: true, images: true } } } },
          },
        })
        if (fullOrder) {
          if (status === 'SHIPPED')    await sendOrderShipped(fullOrder as never)
          if (status === 'DELIVERED')  await sendOrderDelivered(fullOrder as never)
          if (status === 'CANCELLED')  await sendOrderCancelled(fullOrder as never, notes ?? 'Cancelled by admin')
        }
      } catch (emailErr) {
        console.error('[order email error]', emailErr)
        // Never fail the API response due to email
      }
    }

    return NextResponse.json<ApiResponse<typeof updatedOrder>>({ success: true, data: updatedOrder })
  } catch (error) {
    console.error('[PATCH /api/admin/orders/[id]]', error)
    const msg = error instanceof Error ? error.message : 'Failed to update order'
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: msg },
      { status: 500 }
    )
  }
}