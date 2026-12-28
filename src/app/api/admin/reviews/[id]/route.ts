// src/app/api/admin/reviews/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

export const dynamic = 'force-dynamic'

const patchSchema = z.object({
  isVerified: z.boolean(),
})

// ── PATCH — toggle verified ───────────────────────────────────────────────────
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
    const parsed = patchSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Invalid input' },
        { status: 400 }
      )
    }

    const review = await db.review.update({
      where: { id: params.id },
      data:  { isVerified: parsed.data.isVerified },
      select: { id: true, isVerified: true },
    })

    return NextResponse.json<ApiResponse<typeof review>>({ success: true, data: review })
  } catch (error) {
    console.error('[PATCH /api/admin/reviews/[id]]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to update review' },
      { status: 500 }
    )
  }
}

// ── DELETE — hard delete (abusive reviews) ────────────────────────────────────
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

    await db.review.delete({ where: { id: params.id } })

    return NextResponse.json<ApiResponse<{ id: string }>>({
      success: true,
      data: { id: params.id },
    })
  } catch (error) {
    console.error('[DELETE /api/admin/reviews/[id]]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to delete review' },
      { status: 500 }
    )
  }
}