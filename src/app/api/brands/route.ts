// src/app/api/brands/route.ts
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

export const revalidate = 600

export async function GET(): Promise<NextResponse> {
  try {
    const brands = await db.brand.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, slug: true, logo: true },
    })
    return NextResponse.json<ApiResponse<typeof brands>>({
      success: true,
      data: brands,
    })
  } catch (error) {
    console.error('[GET /api/brands]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch brands' },
      { status: 500 }
    )
  }
}