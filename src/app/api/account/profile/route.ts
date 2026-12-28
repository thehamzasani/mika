// src/app/api/account/profile/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

const updateSchema = z.object({
  name:  z.string().min(2).max(60),
  phone: z.string().regex(/^03[0-9]{9}$/).optional().or(z.literal('')),
})

export async function PATCH(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json() as unknown
    const parsed = updateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.errors[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }

    const { name, phone } = parsed.data

    await db.user.update({
      where: { id: session.user.id },
      data: {
        name,
        phone: phone || null,
      },
    })

    return NextResponse.json<ApiResponse<{ updated: true }>>({
      success: true,
      data: { updated: true },
    })
  } catch (error) {
    console.error('[PATCH /api/account/profile]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to update profile' },
      { status: 500 }
    )
  }
}