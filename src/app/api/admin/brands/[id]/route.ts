// src/app/api/admin/brands/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { z } from 'zod'
import { slugify } from '@/lib/utils'
import type { ApiResponse } from '@/types'

export const dynamic = 'force-dynamic'

const brandUpdateSchema = z.object({
  name: z.string().min(1).max(80).optional(),
  slug: z.string().min(1).max(80).regex(/^[a-z0-9-]+$/).optional(),
  logo: z.string().url().optional().nullable(),
})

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

    const existing = await db.brand.findUnique({ where: { id: params.id } })
    if (!existing) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Brand not found' },
        { status: 404 }
      )
    }

    const body: unknown = await request.json()
    const parsed = brandUpdateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.errors[0]?.message ?? 'Validation failed' },
        { status: 400 }
      )
    }

    const { name, slug, logo } = parsed.data

    let finalSlug = existing.slug
    if (slug) {
      finalSlug = slug
    } else if (name && name !== existing.name) {
      finalSlug = slugify(name)
    }

    if (finalSlug !== existing.slug) {
      const conflict = await db.brand.findFirst({
        where: { slug: finalSlug, id: { not: params.id } },
      })
      if (conflict) {
        return NextResponse.json<ApiResponse<never>>(
          { success: false, error: `Slug "${finalSlug}" is already in use` },
          { status: 400 }
        )
      }
    }

    const brand = await db.brand.update({
      where: { id: params.id },
      data: {
        ...(name ? { name } : {}),
        slug: finalSlug,
        ...(logo !== undefined ? { logo: logo ?? null } : {}),
      },
    })

    return NextResponse.json<ApiResponse<unknown>>({ success: true, data: brand })
  } catch (error) {
    console.error('[ADMIN_BRAND_PATCH]', error)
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

    const brand = await db.brand.findUnique({
      where: { id: params.id },
      include: { _count: { select: { products: true } } },
    })

    if (!brand) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Brand not found' },
        { status: 404 }
      )
    }

    if (brand._count.products > 0) {
      // Detach products from brand instead of blocking
      await db.product.updateMany({
        where: { brandId: params.id },
        data: { brandId: null },
      })
    }

    await db.brand.delete({ where: { id: params.id } })

    return NextResponse.json<ApiResponse<unknown>>({
      success: true,
      data: { message: 'Brand deleted' },
    })
  } catch (error) {
    console.error('[ADMIN_BRAND_DELETE]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}