// src/app/api/delivery/provinces/route.ts
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

export const revalidate = 600

interface ProvinceInfo {
  id: string
  province: string
  zone: string
  fee: number
  daysMin: number
  daysMax: number
  codEnabled: boolean
  isActive: boolean
}

export async function GET(): Promise<NextResponse> {
  try {
    const zones = await db.deliveryZone.findMany({
      where: { isActive: true },
      orderBy: { province: 'asc' },
      select: {
        id: true,
        province: true,
        zone: true,
        fee: true,
        daysMin: true,
        daysMax: true,
        codEnabled: true,
        isActive: true,
      },
    })

    const data: ProvinceInfo[] = zones.map((z) => ({
      id: z.id,
      province: z.province,
      zone: z.zone,
      fee: Number(z.fee),
      daysMin: z.daysMin,
      daysMax: z.daysMax,
      codEnabled: z.codEnabled,
      isActive: z.isActive,
    }))

    return NextResponse.json<ApiResponse<ProvinceInfo[]>>({
      success: true,
      data,
    })
  } catch (error) {
    console.error('[GET /api/delivery/provinces]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch delivery zones' },
      { status: 500 }
    )
  }
}