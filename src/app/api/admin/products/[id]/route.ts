// src/app/api/admin/products/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { productUpdateSchemaWithCompare } from '@/lib/validations/product'
import {
  syncProductColors,
  syncProductOccasions,
  syncProductSizeChart,
  syncProductVariants,
} from '@/lib/admin-products'
import { revalidatePath } from 'next/cache'
import type { ApiResponse } from '@/types'

export const dynamic = 'force-dynamic'

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      )
    }

    const product = await db.product.findUnique({
      where: { id: params.id },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true, slug: true } },
        colors: { orderBy: { sortOrder: 'asc' } },
        variants: {
          include: {
            color: { select: { id: true, name: true, hex: true } },
            size: { select: { id: true, label: true } },
          },
          orderBy: [{ name: 'asc' }, { value: 'asc' }],
        },
        sizeChart: {
          include: { size: { select: { id: true, label: true } } },
          orderBy: { sizeId: 'asc' },
        },
        occasions: { include: { occasion: true } },
        _count: { select: { reviews: true, orderItems: true } },
      },
    })

    if (!product) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Product not found' },
        { status: 404 }
      )
    }

    return NextResponse.json<ApiResponse<unknown>>({ success: true, data: product })
  } catch (error) {
    console.error('[ADMIN_PRODUCT_GET]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      )
    }

    const existing = await db.product.findUnique({ where: { id: params.id } })
    if (!existing) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Product not found' },
        { status: 404 }
      )
    }

    const body: unknown = await request.json()
    const parsed = productUpdateSchemaWithCompare.safeParse(body)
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
      stock,
      colors,
      sizeChart,
      occasionIds,
      ...productData
    } = parsed.data

    if (colors) {
      const colorNames = colors.map((c) => c.name.toLowerCase())
      if (new Set(colorNames).size !== colorNames.length) {
        return NextResponse.json<ApiResponse<never>>(
          { success: false, error: 'Each colour name must be unique for a product' },
          { status: 400 }
        )
      }
    }

    // Check SKU uniqueness if changed
    if (productData.sku && productData.sku !== existing.sku) {
      const skuConflict = await db.product.findFirst({
        where: { sku: productData.sku, id: { not: params.id } },
      })
      if (skuConflict) {
        return NextResponse.json<ApiResponse<never>>(
          { success: false, error: `SKU "${productData.sku}" is already in use` },
          { status: 400 }
        )
      }
    }

    // Check slug uniqueness if changed
    if (productData.slug && productData.slug !== existing.slug) {
      const slugConflict = await db.product.findFirst({
        where: { slug: productData.slug, id: { not: params.id } },
      })
      if (slugConflict) {
        return NextResponse.json<ApiResponse<never>>(
          { success: false, error: `Slug "${productData.slug}" is already in use` },
          { status: 400 }
        )
      }
    }

    const product = await db.$transaction(async (tx) => {
      // Colours first so variants can reference the fresh colour ids
      const previousColorCount = Array.isArray(colors)
        ? await tx.productColor.count({ where: { productId: params.id } })
        : 0

      let colorMap: Map<string, string> | null = null
      if (Array.isArray(colors)) {
        colorMap = await syncProductColors(tx, params.id, colors)
      }

      const replaceVariants =
        Array.isArray(variants) &&
        (variants.length > 0 ||
          (Array.isArray(colors) &&
            (colors.length > 0 || previousColorCount > 0)))

      let finalStock: number | undefined
      if (replaceVariants) {
        if (!colorMap) {
          const existingColors = await tx.productColor.findMany({
            where: { productId: params.id },
            select: { id: true, name: true },
          })
          colorMap = new Map(existingColors.map((c) => [c.name, c.id]))
        }
        finalStock = await syncProductVariants(
          tx,
          params.id,
          variants ?? [],
          colorMap
        )
        // Clearing colours/sizes returns the product to manual stock control
        if (
          stock !== undefined &&
          (variants?.length ?? 0) === 0 &&
          (colors?.length ?? 0) === 0
        ) {
          finalStock = stock
        }
      } else if (stock !== undefined) {
        // Legacy products without colours/sizes keep the manually entered stock
        finalStock = stock
      }

      if (occasionIds !== undefined) {
        await syncProductOccasions(tx, params.id, occasionIds)
      }

      if (sizeChart !== undefined) {
        await syncProductSizeChart(tx, params.id, sizeChart)
      }

      return tx.product.update({
        where: { id: params.id },
        data: {
          ...productData,
          ...(productData.fabric !== undefined
            ? { fabric: productData.fabric || null }
            : {}),
          ...(productData.careInstructions !== undefined
            ? { careInstructions: productData.careInstructions || null }
            : {}),
          // Only write stock if we have a definitive value
          ...(finalStock !== undefined ? { stock: finalStock } : {}),
          // Only update these optional fields if they were explicitly sent
          ...(comparePrice !== undefined ? { comparePrice: comparePrice ?? null } : {}),
          ...(brandId !== undefined ? { brandId: brandId ?? null } : {}),
          ...(specs !== undefined ? { specs: specs ?? undefined } : {}),
        },
        include: {
          category: { select: { id: true, name: true, slug: true } },
          brand: { select: { id: true, name: true, slug: true } },
          colors: { orderBy: { sortOrder: 'asc' } },
          variants: {
            include: {
              color: { select: { id: true, name: true, hex: true } },
              size: { select: { id: true, label: true } },
            },
          },
          sizeChart: { include: { size: true } },
          occasions: { include: { occasion: true } },
        },
      })
    })

    // Revalidate shop pages
    revalidatePath('/products')
    revalidatePath(`/products/${product.slug}`)
    revalidatePath('/')
    revalidatePath('/bag')

    return NextResponse.json<ApiResponse<unknown>>({ success: true, data: product })
  } catch (error) {
    console.error('[ADMIN_PRODUCT_PATCH]', error)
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

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      )
    }

    const existing = await db.product.findUnique({ where: { id: params.id } })
    if (!existing) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Product not found' },
        { status: 404 }
      )
    }

    // Soft delete — never hard delete (products have order history)
    await db.product.update({
      where: { id: params.id },
      data: { isActive: false },
    })

    revalidatePath('/products')
    revalidatePath('/')

    return NextResponse.json<ApiResponse<unknown>>({
      success: true,
      data: { message: 'Product deactivated' },
    })
  } catch (error) {
    console.error('[ADMIN_PRODUCT_DELETE]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
