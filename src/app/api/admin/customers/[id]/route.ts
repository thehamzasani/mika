// src/app/api/admin/customers/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

export const dynamic = 'force-dynamic'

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

    const customer = await db.user.findUnique({
      where: { id: params.id },
      select: {
        id:           true,
        name:         true,
        email:        true,
        phone:        true,
        isActive:     true,
        role:         true,
        createdAt:    true,
        addresses:    true,
        orders: {
          orderBy: { createdAt: 'desc' },
          take:    50,
          select: {
            id:            true,
            orderNumber:   true,
            status:        true,
            paymentMethod: true,
            paymentStatus: true,
            total:         true,
            createdAt:     true,
            _count:        { select: { items: true } },
          },
        },
        _count: { select: { orders: true, reviews: true } },
      },
    })

    if (!customer || customer.role !== 'CUSTOMER') {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Customer not found' },
        { status: 404 }
      )
    }

    const totalSpent = customer.orders
      .filter((o) => !['CANCELLED', 'REFUNDED'].includes(o.status))
      .reduce((sum, o) => sum + Number(o.total), 0)

    return NextResponse.json<ApiResponse<typeof customer & { totalSpent: number }>>({
      success: true,
      data: { ...customer, totalSpent },
    })
  } catch (error) {
    console.error('[GET /api/admin/customers/[id]]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch customer' },
      { status: 500 }
    )
  }
}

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

    const body     = await request.json()
    const isActive = Boolean(body.isActive)

    const updated = await db.user.update({
      where: { id: params.id },
      data:  { isActive },
      select: { id: true, isActive: true, name: true, email: true },
    })

    return NextResponse.json<ApiResponse<typeof updated>>({ success: true, data: updated })
  } catch (error) {
    console.error('[PATCH /api/admin/customers/[id]]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to update customer' },
      { status: 500 }
    )
  }
}