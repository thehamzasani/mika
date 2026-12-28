// src/app/api/products/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { db } from '@/lib/db'
import { productQuerySchema } from '@/lib/validations/product'
import type { ApiResponse } from '@/types'

export const revalidate = 300

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = request.nextUrl
    const params = Object.fromEntries(searchParams.entries())
    const parsed = productQuerySchema.safeParse(params)

    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.errors[0]?.message ?? 'Invalid query parameters' },
        { status: 400 }
      )
    }

    const { q, category, brand, minPrice, maxPrice, minRating, sort, page, limit, inStock } = parsed.data
    const skip = (page - 1) * limit

    // Fetch store settings for out-of-stock behavior
    const settings = await db.storeSettings.findFirst({
      select: { outOfStockBehavior: true },
    })

    // Build where clause using Prisma.ProductWhereInput
    const where: Prisma.ProductWhereInput = {
      isActive: true,
    }

    // Stock filter based on store setting
    if (settings?.outOfStockBehavior === 'hide' || inStock === true) {
      where.stock = { gt: 0 }
    }

    // Search query
    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { sku: { contains: q, mode: 'insensitive' } },
      ]
    }

    // Category filter (include children)
    if (category) {
      const categoryRecord = await db.category.findUnique({
        where: { slug: category },
        select: { id: true, children: { select: { id: true } } },
      })
      if (categoryRecord) {
        const categoryIds = [
          categoryRecord.id,
          ...categoryRecord.children.map((c) => c.id),
        ]
        where.categoryId = { in: categoryIds }
      }
    }

    // Brand filter
    if (brand) {
      const brandRecord = await db.brand.findUnique({
        where: { slug: brand },
        select: { id: true },
      })
      if (brandRecord) {
        where.brandId = brandRecord.id
      }
    }

    // Price range
    if (minPrice !== undefined || maxPrice !== undefined) {
      const priceFilter: Prisma.DecimalFilter = {}
      if (minPrice !== undefined) priceFilter.gte = minPrice
      if (maxPrice !== undefined) priceFilter.lte = maxPrice
      where.price = priceFilter
    }

    // Build orderBy using Prisma.ProductOrderByWithRelationInput
    let orderBy: Prisma.ProductOrderByWithRelationInput | Prisma.ProductOrderByWithRelationInput[] =
      { createdAt: 'desc' }

    switch (sort) {
      case 'featured':
        orderBy = [{ isFeatured: 'desc' }, { sold: 'desc' }]
        break
      case 'price_asc':
        orderBy = { price: 'asc' }
        break
      case 'price_desc':
        orderBy = { price: 'desc' }
        break
      case 'newest':
        orderBy = { createdAt: 'desc' }
        break
      case 'best_selling':
        orderBy = { sold: 'desc' }
        break
      case 'top_rated':
        // Sort by avgRating after fetching — Prisma doesn't support aggregate orderBy directly
        orderBy = { sold: 'desc' }
        break
    }

    // Fetch products with computed avgRating
    const [rawProducts, total] = await Promise.all([
      db.product.findMany({
        where,
        orderBy,
        skip,
        take: limit,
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
          reviews: {
            select: { rating: true },
          },
        },
      }),
      db.product.count({ where }),
    ])

    // Compute avgRating and filter by minRating
    let products = rawProducts.map((p) => {
      const avgRating =
        p.reviews.length > 0
          ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / p.reviews.length
          : 0
      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: Number(p.price),
        comparePrice: p.comparePrice ? Number(p.comparePrice) : null,
        images: p.images,
        stock: p.stock,
        sold: p.sold,
        isFeatured: p.isFeatured,
        createdAt: p.createdAt,
        brand: p.brand,
        category: p.category,
        reviewCount: p._count.reviews,
        avgRating: Math.round(avgRating * 10) / 10,
      }
    })

    // Apply rating filter post-fetch
    if (minRating !== undefined) {
      products = products.filter((p) => p.avgRating >= minRating)
    }

    // Sort by rating if requested
    if (sort === 'top_rated') {
      products.sort((a, b) => b.avgRating - a.avgRating)
    }

    const totalPages = Math.ceil(total / limit)

    return NextResponse.json<ApiResponse<{
      products: typeof products
      meta: { total: number; page: number; totalPages: number; limit: number }
    }>>({
      success: true,
      data: {
        products,
        meta: { total, page, totalPages, limit },
      },
    })
  } catch (error) {
    console.error('[GET /api/products]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}