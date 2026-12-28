// src/app/api/admin/currencies/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

export const dynamic = 'force-dynamic'

const rateItemSchema = z.object({
  currency: z.enum(['USD', 'AED', 'GBP']),
  rate:     z.coerce.number().positive(),
})

const bulkSchema = z.object({
  rates: z.array(rateItemSchema).min(1).max(3),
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

    const rates = await db.exchangeRate.findMany({ orderBy: { currency: 'asc' } })
    return NextResponse.json<ApiResponse<typeof rates>>({ success: true, data: rates })
  } catch (error) {
    console.error('[GET /api/admin/currencies]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch rates' },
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

    const results = await db.$transaction(
      parsed.data.rates.map((r) =>
        db.exchangeRate.update({
          where: { currency: r.currency },
          data:  { rate: r.rate, updatedBy: session.user.id },
        })
      )
    )

    return NextResponse.json<ApiResponse<typeof results>>({ success: true, data: results })
  } catch (error) {
    console.error('[POST /api/admin/currencies]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to update rates' },
      { status: 500 }
    )
  }
}