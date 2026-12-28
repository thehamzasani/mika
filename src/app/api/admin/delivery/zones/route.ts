// src/app/api/admin/delivery/zones/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

export const dynamic = 'force-dynamic'

const zoneSchema = z.object({
  province:   z.string().min(1),
  zone:       z.string().min(1),
  fee:        z.coerce.number().min(0),
  daysMin:    z.coerce.number().int().min(1),
  daysMax:    z.coerce.number().int().min(1),
  codEnabled: z.boolean(),
  isActive:   z.boolean(),
})

const bulkSchema = z.object({
  zones: z.array(zoneSchema).min(1).max(10),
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

    const zones = await db.deliveryZone.findMany({
      orderBy: { province: 'asc' },
    })

    return NextResponse.json<ApiResponse<typeof zones>>({ success: true, data: zones })
  } catch (error) {
    console.error('[GET /api/admin/delivery/zones]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch zones' },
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
    const parsed = bulkSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }

    // Upsert all zones in a transaction
    const results = await db.$transaction(
      parsed.data.zones.map((z) =>
        db.deliveryZone.upsert({
          where:  { province: z.province },
          update: {
            zone:       z.zone,
            fee:        z.fee,
            daysMin:    z.daysMin,
            daysMax:    z.daysMax,
            codEnabled: z.codEnabled,
            isActive:   z.isActive,
          },
          create: {
            province:   z.province,
            zone:       z.zone,
            fee:        z.fee,
            daysMin:    z.daysMin,
            daysMax:    z.daysMax,
            codEnabled: z.codEnabled,
            isActive:   z.isActive,
          },
        })
      )
    )

    return NextResponse.json<ApiResponse<typeof results>>({ success: true, data: results })
  } catch (error) {
    console.error('[POST /api/admin/delivery/zones]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to update zones' },
      { status: 500 }
    )
  }
}