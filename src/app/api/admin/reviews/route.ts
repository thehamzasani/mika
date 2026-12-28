// src/app/api/admin/reviews/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(request.url)
    const page       = Math.max(1, parseInt(searchParams.get('page')     ?? '1'))
    const limit      = Math.min(50, parseInt(searchParams.get('limit')    ?? '20'))
    const rating     = searchParams.get('rating')     ?? ''   // '1'–'5'
    const verified   = searchParams.get('verified')   ?? ''   // 'true' | 'false'
    const productId  = searchParams.get('productId')  ?? ''
    const userId     = searchParams.get('userId')     ?? ''

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: Record<string, any> = {}
    if (rating)    where.rating     = parseInt(rating)
    if (verified === 'true')  where.isVerified = true
    if (verified === 'false') where.isVerified = false
    if (productId) where.productId  = productId
    if (userId)    where.userId     = userId

    const [reviews, total] = await Promise.all([
      db.review.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip:    (page - 1) * limit,
        take:    limit,
        include: {
          product: { select: { id: true, name: true, slug: true, images: true } },
          user:    { select: { id: true, name: true, email: true } },
        },
      }),
      db.review.count({ where }),
    ])

    const data = {
      reviews: reviews.map((r) => ({
        id:          r.id,
        rating:      r.rating,
        title:       r.title,
        body:        r.body,
        isVerified:  r.isVerified,
        createdAt:   r.createdAt,
        product: {
          id:    r.product.id,
          name:  r.product.name,
          slug:  r.product.slug,
          image: r.product.images?.[0] ?? '/images/placeholder.svg',
        },
        user: {
          id:    r.user.id,
          name:  r.user.name ?? 'Unknown',
          email: r.user.email,
        },
      })),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    }

    return NextResponse.json<ApiResponse<typeof data>>({ success: true, data })
  } catch (error) {
    console.error('[GET /api/admin/reviews]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch reviews' },
      { status: 500 }
    )
  }
}