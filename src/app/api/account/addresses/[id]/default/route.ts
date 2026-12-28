// src/app/api/account/addresses/[id]/default/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

export async function PATCH(
  _request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const address = await db.address.findUnique({
      where: { id: params.id },
      select: { userId: true },
    })

    if (!address || address.userId !== session.user.id) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Address not found' },
        { status: 404 }
      )
    }

    // Clear all defaults, then set new one
    await db.$transaction([
      db.address.updateMany({
        where: { userId: session.user.id },
        data: { isDefault: false },
      }),
      db.address.update({
        where: { id: params.id },
        data: { isDefault: true },
      }),
    ])

    return NextResponse.json<ApiResponse<{ updated: true }>>({
      success: true,
      data: { updated: true },
    })
  } catch (error) {
    console.error('[PATCH /api/account/addresses/[id]/default]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to update default' },
      { status: 500 }
    )
  }
}