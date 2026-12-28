// src/app/api/notices/checkout/route.ts
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

export const revalidate = 60

export async function GET(): Promise<NextResponse> {
  try {
    const now = new Date()

    const notices = await db.checkoutNotice.findMany({
      where: {
        isActive: true,
        OR: [{ showFrom: null }, { showFrom: { lte: now } }],
        AND: [
          { OR: [{ expiresAt: null }, { expiresAt: { gte: now } }] },
        ],
      },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      take: 5,
    })

    return NextResponse.json<ApiResponse<typeof notices>>({ success: true, data: notices })
  } catch (error) {
    console.error('[GET /api/notices/checkout]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch notices' },
      { status: 500 }
    )
  }
}