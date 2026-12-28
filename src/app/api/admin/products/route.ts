// src/app/api/admin/products/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { productCreateSchema, productQuerySchema } from '@/lib/validations/product'
import {
  syncProductColors,
  syncProductOccasions,
  syncProductSizeChart,
  syncProductVariants,
} from '@/lib/admin-products'
import type { ApiResponse } from '@/types'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(request.url)
    const parsed = productQuerySchema.safeParse(Object.fromEntries(searchParams))
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.errors[0]?.message ?? 'Invalid query' },
        { status: 400 }
      )
    }

    const { q, category, brand, status, page, limit, sort } = parsed.data

    const where: Record<string, unknown> = {}

    if (status === 'active') where.isActive = true
    else if (status === 'inactive') where.isActive = false

    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { sku: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ]
    }

    if (category) {
      where.category = { slug: category }
    }

    if (brand) {
      where.brand = { slug: brand }
    }

    const orderBy: Record<string, string> = {}
    switch (sort) {
      case 'price_asc': orderBy.price = 'asc'; break
      case 'price_desc': orderBy.price = 'desc'; break
      case 'newest': orderBy.createdAt = 'desc'; break
      case 'best_selling': orderBy.sold = 'desc'; break
      default: orderBy.createdAt = 'desc'
    }

    const skip = (page - 1) * limit

    const [products, total] = await Promise.all([
      db.product.findMany({
        where,
        select: {
          id: true,
          name: true,
          slug: true,
          price: true,
          comparePrice: true,
          sku: true,
          stock: true,
          sold: true,
          images: true,
          isFeatured: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          category: { select: { id: true, name: true, slug: true } },
          brand: { select: { id: true, name: true, slug: true } },
          colors: { select: { id: true, name: true, hex: true }, orderBy: { sortOrder: 'asc' } },
          _count: { select: { variants: true, reviews: true } },
        },
        orderBy,
        skip,
        take: limit,
      }),
      db.product.count({ where }),
    ])

    return NextResponse.json<ApiResponse<unknown>>({
      success: true,
      data: {
        products,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    })
  } catch (error) {
    console.error('[ADMIN_PRODUCTS_GET]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      )
    }

    const body: unknown = await request.json()
    const parsed = productCreateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.errors[0]?.message ?? 'Validation failed' },
        { status: 400 }
      )
    }

    const {
      variants,
      specs,
      brandId,
      comparePrice,
      colors,
      sizeChart,
      occasionIds,
      ...productData
    } = parsed.data

    // Colour names must be unique within a product
    const colorNames = colors.map((c) => c.name.toLowerCase())
    if (new Set(colorNames).size !== colorNames.length) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Each colour name must be unique for a product' },
        { status: 400 }
      )
    }

    // Check SKU uniqueness
    const existingSku = await db.product.findUnique({ where: { sku: productData.sku } })
    if (existingSku) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: `SKU "${productData.sku}" is already in use` },
        { status: 400 }
      )
    }

    // Check slug uniqueness
    const existingSlug = await db.product.findUnique({ where: { slug: productData.slug } })
    if (existingSlug) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: `Slug "${productData.slug}" is already in use` },
        { status: 400 }
      )
    }

    const shouldSyncVariants = variants.length > 0 || colors.length > 0

    const product = await db.$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          ...productData,
          stock: shouldSyncVariants ? 0 : productData.stock,
          comparePrice: comparePrice ?? null,
          brandId: brandId ?? null,
          specs: specs ?? undefined,
          fabric: productData.fabric || null,
          careInstructions: productData.careInstructions || null,
        },
      })

      const colorNameToId =
        colors.length > 0
          ? await syncProductColors(tx, created.id, colors)
          : new Map<string, string>()

      let finalStock = productData.stock
      if (shouldSyncVariants) {
        finalStock = await syncProductVariants(tx, created.id, variants, colorNameToId)
      }

      await syncProductOccasions(tx, created.id, occasionIds)
      await syncProductSizeChart(tx, created.id, sizeChart)

      if (shouldSyncVariants) {
        await tx.product.update({
          where: { id: created.id },
          data: { stock: finalStock },
        })
      }

      return tx.product.findUnique({
        where: { id: created.id },
        include: {
          category: { select: { id: true, name: true } },
          brand: { select: { id: true, name: true } },
          colors: { orderBy: { sortOrder: 'asc' } },
          variants: { include: { color: true, size: true } },
          sizeChart: { include: { size: true } },
          occasions: { include: { occasion: true } },
        },
      })
    })

    return NextResponse.json<ApiResponse<unknown>>(
      { success: true, data: product },
      { status: 201 }
    )
  } catch (error) {
    console.error('[ADMIN_PRODUCTS_POST]', error)
    const prismaError = error as { code?: string }
    if (prismaError?.code === 'P2002') {
      return NextResponse.json<ApiResponse<never>>(
        {
          success: false,
          error: 'A duplicate colour, variant, or SKU was found. Please check your inputs.',
        },
        { status: 400 }
      )
    }
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
