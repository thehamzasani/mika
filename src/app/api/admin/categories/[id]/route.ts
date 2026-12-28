// src/app/api/admin/categories/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { z } from 'zod'
import { slugify } from '@/lib/utils'
import { revalidatePath } from 'next/cache'
import type { ApiResponse } from '@/types'

export const dynamic = 'force-dynamic'

const categoryUpdateSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  slug: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/).optional(),
  description: z.string().optional().nullable(),
  image: z.string().url().optional().nullable(),
  parentId: z.string().optional().nullable(),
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

    const existing = await db.category.findUnique({ where: { id: params.id } })
    if (!existing) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Category not found' },
        { status: 404 }
      )
    }

    const body: unknown = await request.json()
    const parsed = categoryUpdateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.errors[0]?.message ?? 'Validation failed' },
        { status: 400 }
      )
    }

    const { name, slug, ...rest } = parsed.data

    let finalSlug = existing.slug
    if (slug) {
      finalSlug = slug
    } else if (name && name !== existing.name) {
      finalSlug = slugify(name)
    }

    // Check slug conflict
    if (finalSlug !== existing.slug) {
      const conflict = await db.category.findFirst({
        where: { slug: finalSlug, id: { not: params.id } },
      })
      if (conflict) {
        return NextResponse.json<ApiResponse<never>>(
          { success: false, error: `Slug "${finalSlug}" is already in use` },
          { status: 400 }
        )
      }
    }

    const category = await db.category.update({
      where: { id: params.id },
      data: {
        ...(name ? { name } : {}),
        slug: finalSlug,
        ...rest,
      },
    })

    revalidatePath('/')

    return NextResponse.json<ApiResponse<unknown>>({ success: true, data: category })
  } catch (error) {
    console.error('[ADMIN_CATEGORY_PATCH]', error)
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

    const category = await db.category.findUnique({
      where: { id: params.id },
      include: { _count: { select: { products: true, children: true } } },
    })

    if (!category) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Category not found' },
        { status: 404 }
      )
    }

    if (category._count.products > 0) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: `Cannot delete: ${category._count.products} product(s) are in this category` },
        { status: 400 }
      )
    }

    if (category._count.children > 0) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: `Cannot delete: this category has ${category._count.children} sub-categories` },
        { status: 400 }
      )
    }

    await db.category.delete({ where: { id: params.id } })

    revalidatePath('/')

    return NextResponse.json<ApiResponse<unknown>>({
      success: true,
      data: { message: 'Category deleted' },
    })
  } catch (error) {
    console.error('[ADMIN_CATEGORY_DELETE]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}