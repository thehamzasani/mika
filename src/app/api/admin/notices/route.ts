// src/app/api/admin/notices/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { noticeSchema } from '@/lib/validations/notice'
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

    const notices = await db.checkoutNotice.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    })

    return NextResponse.json<ApiResponse<typeof notices>>({ success: true, data: notices })
  } catch (error) {
    console.error('[GET /api/admin/notices]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch notices' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const parsed = noticeSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }

    const d = parsed.data
    const notice = await db.checkoutNotice.create({
      data: {
        type:          d.type,
        title:         d.title,
        message:       d.message,
        isDismissible: d.isDismissible,
        isActive:      d.isActive,
        sortOrder:     d.sortOrder,
        showFrom:      d.showFrom  ? new Date(d.showFrom)  : null,
        expiresAt:     d.expiresAt ? new Date(d.expiresAt) : null,
        createdBy:     session.user.id,
      },
    })

    return NextResponse.json<ApiResponse<typeof notice>>(
      { success: true, data: notice },
      { status: 201 }
    )
  } catch (error) {
    console.error('[POST /api/admin/notices]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to create notice' },
      { status: 500 }
    )
  }
}