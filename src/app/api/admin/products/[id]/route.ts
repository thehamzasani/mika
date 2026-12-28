// src/app/api/admin/products/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { productUpdateSchema } from '@/lib/validations/product'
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
        variants: { orderBy: [{ name: 'asc' }, { value: 'asc' }] },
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
    const parsed = productUpdateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.errors[0]?.message ?? 'Validation failed' },
        { status: 400 }
      )
    }

    const { variants, specs, brandId, comparePrice, stock, ...productData } = parsed.data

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
      // ── Determine final stock value ─────────────────────────────────────────
      // Rule:
      //   - If variants array has items → sync variants, then recalculate stock
      //     as SUM of active variant stocks (ignore the stock field)
      //   - If variants array is empty or undefined → no variant sync at all,
      //     use the stock value the user typed in the form directly
      //   - If stock is also undefined → keep existing stock unchanged

      let finalStock: number | undefined

      const hasVariants = Array.isArray(variants) && variants.length > 0

      if (hasVariants) {
        // ── VARIANT SYNC ────────────────────────────────────────────────────
        const existingVariants = await tx.productVariant.findMany({
          where: { productId: params.id },
          select: { id: true },
        })
        const existingIdSet = new Set(existingVariants.map(v => v.id))
        const incomingIds   = new Set(
          variants.filter(v => v.id).map(v => v.id as string)
        )

        // 1. Delete variants that were removed
        const toDeleteIds = Array.from(existingIdSet).filter(id => !incomingIds.has(id))
        if (toDeleteIds.length > 0) {
          await tx.productVariant.deleteMany({
            where: { id: { in: toDeleteIds } },
          })
        }

        // 2. Update existing variants
        for (const variant of variants) {
          if (variant.id && existingIdSet.has(variant.id)) {
            await tx.productVariant.update({
              where: { id: variant.id },
              data: {
                name:          variant.name,
                value:         variant.value,
                priceModifier: variant.priceModifier,
                stock:         variant.stock,
                sku:           variant.sku ?? null,
                isActive:      variant.isActive,
              },
            })
          }
        }

        // 3. Create new variants (no id or id not in existing set)
        const toCreate = variants.filter(v => !v.id || !existingIdSet.has(v.id))
        for (const variant of toCreate) {
          await tx.productVariant.create({
            data: {
              productId:     params.id,
              name:          variant.name,
              value:         variant.value,
              priceModifier: variant.priceModifier,
              stock:         variant.stock,
              sku:           variant.sku ?? null,
              isActive:      variant.isActive,
            },
          })
        }

        // 4. Recalculate stock AFTER all variant operations are complete
        const aggregate = await tx.productVariant.aggregate({
          where: { productId: params.id, isActive: true },
          _sum:  { stock: true },
        })
        finalStock = aggregate._sum.stock ?? 0

      } else {
        // No variants — use the stock value the user typed, or keep existing
        if (stock !== undefined) {
          finalStock = stock
        }
        // If stock is also undefined, finalStock stays undefined → not updated
      }

      // ── PRODUCT UPDATE ────────────────────────────────────────────────────
      return tx.product.update({
        where: { id: params.id },
        data: {
          ...productData,
          // Only write stock if we have a definitive value
          ...(finalStock !== undefined ? { stock: finalStock } : {}),
          // Only update these optional fields if they were explicitly sent
          ...(comparePrice !== undefined ? { comparePrice: comparePrice ?? null } : {}),
          ...(brandId      !== undefined ? { brandId:      brandId      ?? null } : {}),
          ...(specs        !== undefined ? { specs:        specs        ?? undefined } : {}),
        },
        include: {
          category: { select: { id: true, name: true, slug: true } },
          brand:    { select: { id: true, name: true, slug: true } },
          variants: { orderBy: [{ name: 'asc' }, { value: 'asc' }] },
        },
      })
    })

    // Revalidate shop pages
    revalidatePath('/products')
    revalidatePath(`/products/${product.slug}`)
    revalidatePath('/')

    return NextResponse.json<ApiResponse<unknown>>({ success: true, data: product })
  } catch (error) {
    console.error('[ADMIN_PRODUCT_PATCH]', error)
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
      data:  { isActive: false },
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