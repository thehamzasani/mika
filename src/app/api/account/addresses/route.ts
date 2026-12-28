// src/app/api/account/addresses/route.ts
// Update existing file — add POST handler

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

export async function GET(): Promise<NextResponse> {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const addresses = await db.address.findMany({
      where: { userId: session.user.id },
      orderBy: [{ isDefault: 'desc' }, { id: 'asc' }],
    })

    return NextResponse.json<ApiResponse<typeof addresses>>({
      success: true,
      data: addresses,
    })
  } catch (error) {
    console.error('[GET /api/account/addresses]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch addresses' },
      { status: 500 }
    )
  }
}

const addressCreateSchema = z.object({
  label:      z.string().min(1).max(50).default('Home'),
  street:     z.string().min(5).max(200),
  city:       z.string().min(2).max(100),
  province:   z.enum(['Punjab', 'Sindh', 'KPK', 'Balochistan', 'ICT', 'AJK', 'GB']),
  postalCode: z.string().max(10).optional().nullable(),
  phone:      z.string().regex(/^03[0-9]{9}$/).optional().nullable().or(z.literal('')),
})

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json() as unknown
    const parsed = addressCreateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.errors[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }

    const { label, street, city, province, postalCode, phone } = parsed.data

    // Check if this is the first address — make it default
    const existingCount = await db.address.count({
      where: { userId: session.user.id },
    })

    const address = await db.address.create({
      data: {
        userId:    session.user.id,
        label,
        street,
        city,
        province,
        postalCode: postalCode ?? null,
        phone:      phone || null,
        country:    'Pakistan',
        isDefault:  existingCount === 0,
      },
    })

    return NextResponse.json<ApiResponse<typeof address>>(
      { success: true, data: address },
      { status: 201 }
    )
  } catch (error) {
    console.error('[POST /api/account/addresses]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to add address' },
      { status: 500 }
    )
  }
}