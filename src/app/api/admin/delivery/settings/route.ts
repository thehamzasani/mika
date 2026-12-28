// src/app/api/admin/delivery/settings/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'
import { log } from 'console'

export const dynamic = 'force-dynamic'

const settingsSchema = z.object({
  freeThreshold:  z.coerce.number().min(0).optional(),
  freeEnabled:    z.boolean().optional(),
  defaultDaysMin: z.coerce.number().int().min(1).optional(),
  defaultDaysMax: z.coerce.number().int().min(1).optional(),
  deliveryLabel:  z.string().min(1).max(100).optional(),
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

    const settings = await db.deliverySettings.findFirst()
    return NextResponse.json<ApiResponse<typeof settings>>({ success: true, data: settings })
  } catch (error) {
    console.error('[GET /api/admin/delivery/settings]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch settings' },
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
    const parsed = settingsSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }

    const existing = await db.deliverySettings.findFirst()
    // console.log(existing);
    
    const settings = existing
      ? await db.deliverySettings.update({
          where: { id: existing.id },
          data:  parsed.data,
        })
      : await db.deliverySettings.create({
          data: {
            freeThreshold:  parsed.data.freeThreshold ?? 5000,
            freeEnabled:    parsed.data.freeEnabled    ?? true,
            defaultDaysMin: parsed.data.defaultDaysMin ?? 3,
            defaultDaysMax: parsed.data.defaultDaysMax ?? 5,
            deliveryLabel:  parsed.data.deliveryLabel  ?? 'Standard Delivery',
          },
        })
        // console.log(settings)
    return NextResponse.json<ApiResponse<typeof settings>>({ success: true, data: settings })
  } catch (error) {
    console.error('[PATCH /api/admin/delivery/settings]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to update settings' },
      { status: 500 }
    )
  }
}