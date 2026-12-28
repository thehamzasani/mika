// src/app/api/products/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { parseCatalogFilters, queryProducts } from '@/lib/catalog'
import type { ApiResponse } from '@/types'

export const revalidate = 300

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const raw: Record<string, string | string[]> = {}
    for (const key of Array.from(new Set(request.nextUrl.searchParams.keys()))) {
      const values = request.nextUrl.searchParams.getAll(key)
      raw[key] = values.length > 1 ? values : values[0]
    }

    const filters = parseCatalogFilters(raw)
    const { products, meta } = await queryProducts(filters)

    return NextResponse.json<
      ApiResponse<{
        products: typeof products
        meta: typeof meta
      }>
    >({
      success: true,
      data: { products, meta },
    })
  } catch (error) {
    console.error('[GET /api/products]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}
