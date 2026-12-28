// src/app/api/admin/delivery/cod/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

export const dynamic = 'force-dynamic'

const codSchema = z.object({
  enabled:              z.boolean().optional(),
  extraFee:             z.coerce.number().min(0).optional(),
  maxOrderAmount:       z.coerce.number().min(0).optional().nullable(),
  confirmationRequired: z.boolean().optional(),
  customerNote:         z.string().min(1).max(500).optional(),
})

export async function GET(): Promise<NextResponse> {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      )
    }

    const cod = await db.codSettings.findFirst()
    return NextResponse.json<ApiResponse<typeof cod>>({ success: true, data: cod })
  } catch (error) {
    console.error('[GET /api/admin/delivery/cod]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch COD settings' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const parsed = codSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }

    const existing = await db.codSettings.findFirst()

    const cod = existing
      ? await db.codSettings.update({
          where: { id: existing.id },
          data:  parsed.data,
        })
      : await db.codSettings.create({
          data: {
            enabled:              parsed.data.enabled              ?? true,
            extraFee:             parsed.data.extraFee             ?? 0,
            maxOrderAmount:       parsed.data.maxOrderAmount       ?? null,
            confirmationRequired: parsed.data.confirmationRequired ?? true,
            customerNote:         parsed.data.customerNote         ??
              'Our team will call you to confirm your order before dispatch. Please keep your phone available.',
          },
        })

    return NextResponse.json<ApiResponse<typeof cod>>({ success: true, data: cod })
  } catch (error) {
    console.error('[PATCH /api/admin/delivery/cod]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to update COD settings' },
      { status: 500 }
    )
  }
}