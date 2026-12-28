// src/app/api/account/addresses/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

export async function DELETE(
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

    await db.address.delete({ where: { id: params.id } })

    return NextResponse.json<ApiResponse<{ deleted: true }>>({
      success: true,
      data: { deleted: true },
    })
  } catch (error) {
    console.error('[DELETE /api/account/addresses/[id]]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to delete address' },
      { status: 500 }
    )
  }
}