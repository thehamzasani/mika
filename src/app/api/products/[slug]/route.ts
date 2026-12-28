// src/app/api/products/[slug]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

export const revalidate = 300

export async function GET(
  _request: NextRequest,
  { params }: { params: { slug: string } }
): Promise<NextResponse> {
  try {
    const { slug } = params

    const product = await db.product.findUnique({
      where: { slug },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
            parentId: true,
            parent: { select: { id: true, name: true, slug: true } },
          },
        },
        brand: {
          select: { id: true, name: true, slug: true, logo: true },
        },
        colors: {
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' },
        },
        variants: {
          where: { isActive: true },
          orderBy: [{ name: 'asc' }, { value: 'asc' }],
          include: {
            color: { select: { id: true, name: true, hex: true } },
            size: { select: { id: true, label: true, ageGroup: true } },
          },
        },
        sizeChart: {
          include: {
            size: { select: { id: true, label: true, sortOrder: true } },
          },
          orderBy: { size: { sortOrder: 'asc' } },
        },
        occasions: {
          include: {
            occasion: {
              select: { id: true, name: true, slug: true },
            },
          },
        },
        reviews: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: {
            user: {
              select: { id: true, name: true, image: true },
            },
          },
        },
        _count: {
          select: { reviews: true },
        },
      },
    })

    if (!product || !product.isActive) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Product not found' },
        { status: 404 }
      )
    }

    const allRatings = await db.review.aggregate({
      where: { productId: product.id },
      _avg: { rating: true },
      _count: { rating: true },
    })

    const avgRating = allRatings._avg.rating
      ? Math.round(allRatings._avg.rating * 10) / 10
      : 0

    const productData = {
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      fabric: product.fabric,
      careInstructions: product.careInstructions,
      price: Number(product.price),
      comparePrice: product.comparePrice ? Number(product.comparePrice) : null,
      sku: product.sku,
      stock: product.stock,
      sold: product.sold,
      images: product.images,
      isFeatured: product.isFeatured,
      isActive: product.isActive,
      specs: product.specs,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
      category: product.category,
      brand: product.brand,
      colors: product.colors,
      variants: product.variants.map((v) => ({
        id: v.id,
        colorId: v.colorId,
        sizeId: v.sizeId,
        name: v.name,
        value: v.value,
        priceModifier: Number(v.priceModifier),
        stock: v.stock,
        sku: v.sku,
        isActive: v.isActive,
      })),
      sizeChart: product.sizeChart.map((row) => ({
        id: row.id,
        sizeId: row.sizeId,
        label: row.size.label,
        sortOrder: row.size.sortOrder,
        chest: row.chest !== null ? Number(row.chest) : null,
        length: row.length !== null ? Number(row.length) : null,
        unit: row.unit,
      })),
      occasions: product.occasions.map((o) => o.occasion),
      reviews: product.reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        title: r.title,
        body: r.body,
        isVerified: r.isVerified,
        createdAt: r.createdAt,
        user: {
          id: r.user.id,
          name: r.user.name,
          image: r.user.image,
          initial: r.user.name?.[0]?.toUpperCase() ?? '?',
        },
      })),
      reviewCount: product._count.reviews,
      avgRating,
    }

    return NextResponse.json<ApiResponse<typeof productData>>({
      success: true,
      data: productData,
    })
  } catch (error) {
    console.error('[GET /api/products/[slug]]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch product' },
      { status: 500 }
    )
  }
}
