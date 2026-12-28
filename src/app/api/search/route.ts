// src/app/api/search/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

interface SearchResult {
  id: string
  name: string
  slug: string
  price: number
  image: string
  category: { name: string; slug: string }
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const q = request.nextUrl.searchParams.get('q')?.trim()

    if (!q || q.length < 2) {
      return NextResponse.json<ApiResponse<SearchResult[]>>({
        success: true,
        data: [],
      })
    }

    // Sanitize input — remove special chars that break tsquery
    const sanitized = q.replace(/[^a-zA-Z0-9\s\u0600-\u06FF]/g, ' ').trim()
    if (!sanitized) {
      return NextResponse.json<ApiResponse<SearchResult[]>>({
        success: true,
        data: [],
      })
    }

    // Build plainto_tsquery search terms
    // Use plain search (not phrase) for better UX — each word searched independently
    type RawResult = {
      id: string
      name: string
      slug: string
      price: string | number
      images: string[]
      category_name: string
      category_slug: string
    }

    const results = await db.$queryRaw<RawResult[]>`
      SELECT
        p.id,
        p.name,
        p.slug,
        p.price,
        p.images,
        c.name AS category_name,
        c.slug AS category_slug
      FROM "Product" p
      JOIN "Category" c ON c.id = p."categoryId"
      WHERE
        p."isActive" = true
        AND p.stock > 0
        AND (
          to_tsvector('english', p.name || ' ' || p.description)
          @@ plainto_tsquery('english', ${sanitized})
          OR p.name ILIKE ${'%' + sanitized + '%'}
          OR p.sku ILIKE ${'%' + sanitized + '%'}
        )
      ORDER BY
        ts_rank(
          to_tsvector('english', p.name || ' ' || p.description),
          plainto_tsquery('english', ${sanitized})
        ) DESC,
        p.sold DESC
      LIMIT 10
    `

    const data: SearchResult[] = results.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      price: Number(r.price),
      image: Array.isArray(r.images) && r.images.length > 0
        ? (r.images[0] as string)
        : '/images/placeholder.svg',
      category: {
        name: r.category_name,
        slug: r.category_slug,
      },
    }))

    return NextResponse.json<ApiResponse<SearchResult[]>>({
      success: true,
      data,
    })
  } catch (error) {
    console.error('[GET /api/search]', error)
    // Return empty array on error — search should never 500 to the user
    return NextResponse.json<ApiResponse<SearchResult[]>>({
      success: true,
      data: [],
    })
  }
}