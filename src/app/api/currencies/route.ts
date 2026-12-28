// src/app/api/currencies/route.ts
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

export const revalidate = 300

interface CurrencyRate {
  currency: string
  rate: number
  symbol: string
  flag: string
  name: string
  updatedAt: Date
}

export async function GET(): Promise<NextResponse> {
  try {
    const rates = await db.exchangeRate.findMany({
      orderBy: { currency: 'asc' },
      select: {
        currency: true,
        rate: true,
        symbol: true,
        flag: true,
        name: true,
        updatedAt: true,
      },
    })

    const data: CurrencyRate[] = rates.map((r) => ({
      currency: r.currency,
      rate: Number(r.rate),
      symbol: r.symbol,
      flag: r.flag,
      name: r.name,
      updatedAt: r.updatedAt,
    }))

    return NextResponse.json<ApiResponse<CurrencyRate[]>>({
      success: true,
      data,
    })
  } catch (error) {
    console.error('[GET /api/currencies]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch exchange rates' },
      { status: 500 }
    )
  }
}