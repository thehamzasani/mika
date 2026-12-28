// src/app/api/reviews/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

const reviewCreateSchema = z.object({
  productId: z.string().cuid(),
  rating:    z.number().int().min(1).max(5),
  title:     z.string().trim().max(100).optional(),
  body:      z.string().trim().min(10).max(2000),
})

// GET /api/reviews?productId=xxx&page=1&limit=10
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = request.nextUrl
    const productId = searchParams.get('productId')
    const page  = Math.max(1, parseInt(searchParams.get('page')  ?? '1', 10))
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') ?? '10', 10)))

    if (!productId) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'productId is required' },
        { status: 400 }
      )
    }

    const skip = (page - 1) * limit

    const [reviews, total] = await Promise.all([
      db.review.findMany({
        where: { productId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          rating: true,
          title: true,
          body: true,
          isVerified: true,
          createdAt: true,
          user: {
            select: { id: true, name: true, image: true },
          },
        },
      }),
      db.review.count({ where: { productId } }),
    ])

    // Compute rating breakdown
    const breakdown = await db.review.groupBy({
      by: ['rating'],
      where: { productId },
      _count: { rating: true },
    })

    const ratingBreakdown: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    for (const b of breakdown) {
      ratingBreakdown[b.rating] = b._count.rating
    }

    const data = {
      reviews: reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        title: r.title,
        body: r.body,
        isVerified: r.isVerified,
        createdAt: r.createdAt,
        user: {
          id: r.user.id,
          name: r.user.name ?? 'Anonymous',
          image: r.user.image,
          initial: r.user.name?.[0]?.toUpperCase() ?? '?',
        },
      })),
      meta: {
        total,
        page,
        totalPages: Math.ceil(total / limit),
        limit,
      },
      ratingBreakdown,
    }

    return NextResponse.json<ApiResponse<typeof data>>({
      success: true,
      data,
    })
  } catch (error) {
    console.error('[GET /api/reviews]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch reviews' },
      { status: 500 }
    )
  }
}

// POST /api/reviews — auth required
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body: unknown = await request.json()
    const parsed = reviewCreateSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.errors[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }

    const { productId, rating, title, body: reviewBody } = parsed.data
    const userId = session.user.id

    // Verify product exists and is active
    const product = await db.product.findUnique({
      where: { id: productId },
      select: { id: true, isActive: true },
    })

    if (!product || !product.isActive) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Product not found' },
        { status: 404 }
      )
    }

    // Check if user has a delivered or shipped order containing this product
    const eligibleOrder = await db.orderItem.findFirst({
      where: {
        productId,
        order: {
          userId,
          status: { in: ['DELIVERED', 'SHIPPED'] },
        },
      },
      select: { id: true },
    })

    if (!eligibleOrder) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Purchase required — you can only review products you have ordered' },
        { status: 403 }
      )
    }

    // Upsert review (one per user per product enforced by @@unique)
    const review = await db.review.upsert({
      where: {
        userId_productId: { userId, productId },
      },
      update: {
        rating,
        title: title ?? null,
        body: reviewBody,
      },
      create: {
        userId,
        productId,
        rating,
        title: title ?? null,
        body: reviewBody,
        isVerified: true, // Verified because purchase was confirmed
      },
      select: {
        id: true,
        rating: true,
        title: true,
        body: true,
        isVerified: true,
        createdAt: true,
      },
    })

    return NextResponse.json<ApiResponse<typeof review>>(
      { success: true, data: review },
      { status: 201 }
    )
  } catch (error) {
    console.error('[POST /api/reviews]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to submit review' },
      { status: 500 }
    )
  }
}