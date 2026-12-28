// src/app/api/wishlist/route.ts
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

    const wishlist = await db.wishlist.findMany({
      where: { userId: session.user.id },
      orderBy: { addedAt: 'desc' },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            price: true,
            comparePrice: true,
            images: true,
            stock: true,
            sold: true,
            isFeatured: true,
            createdAt: true,
            brand: { select: { name: true } },
            category: { select: { name: true, slug: true } },
            _count: { select: { reviews: true } },
            reviews: { select: { rating: true } },
          },
        },
      },
    })

    const data = {
      items: wishlist.map((w) => {
        const avgRating =
          w.product.reviews.length > 0
            ? w.product.reviews.reduce((s, r) => s + r.rating, 0) /
              w.product.reviews.length
            : 0
        return {
          wishlistId: w.id,
          addedAt: w.addedAt,
          product: {
            id: w.product.id,
            name: w.product.name,
            slug: w.product.slug,
            price: Number(w.product.price),
            comparePrice: w.product.comparePrice
              ? Number(w.product.comparePrice)
              : null,
            images: w.product.images,
            stock: w.product.stock,
            sold: w.product.sold,
            isFeatured: w.product.isFeatured,
            createdAt: w.product.createdAt,
            brand: w.product.brand,
            category: w.product.category,
            reviewCount: w.product._count.reviews,
            avgRating: Math.round(avgRating * 10) / 10,
          },
        }
      }),
      count: wishlist.length,
    }

    return NextResponse.json<ApiResponse<typeof data>>({
      success: true,
      data,
    })
  } catch (error) {
    console.error('[GET /api/wishlist]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch wishlist' },
      { status: 500 }
    )
  }
}

const toggleSchema = z.object({
  productId: z.string().min(1),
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

    const userId = session.user.id
    const body = await request.json() as unknown
    const parsed = toggleSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'productId is required' },
        { status: 400 }
      )
    }

    const { productId } = parsed.data

    const existing = await db.wishlist.findUnique({
      where: { userId_productId: { userId, productId } },
    })

    let isWishlisted: boolean

    if (existing) {
      await db.wishlist.delete({
        where: { userId_productId: { userId, productId } },
      })
      isWishlisted = false
    } else {
      await db.wishlist.create({
        data: { userId, productId },
      })
      isWishlisted = true
    }

    const count = await db.wishlist.count({ where: { userId } })

    return NextResponse.json<ApiResponse<{ isWishlisted: boolean; count: number }>>({
      success: true,
      data: { isWishlisted, count },
    })
  } catch (error) {
    console.error('[POST /api/wishlist]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to update wishlist' },
      { status: 500 }
    )
  }
}