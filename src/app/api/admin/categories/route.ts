// src/app/api/admin/categories/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { z } from 'zod'
import { slugify } from '@/lib/utils'
import { revalidatePath } from 'next/cache'
import type { ApiResponse } from '@/types'

export const dynamic = 'force-dynamic'

const categoryCreateSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(80),
  slug: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/, 'Invalid slug format').optional(),
  description: z.string().optional().nullable(),
  image: z.string().url().optional().nullable(),
  parentId: z.string().optional().nullable(),
})

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      )
    }

    const categories = await db.category.findMany({
      where: { parentId: null },
      include: {
        children: {
          include: { _count: { select: { products: true } } },
          orderBy: { name: 'asc' },
        },
        _count: { select: { products: true } },
      },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json<ApiResponse<unknown>>({ success: true, data: categories })
  } catch (error) {
    console.error('[ADMIN_CATEGORIES_GET]', error)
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
    const parsed = categoryCreateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.errors[0]?.message ?? 'Validation failed' },
        { status: 400 }
      )
    }

    const { name, slug, description, image, parentId } = parsed.data

    const finalSlug = slug ?? slugify(name)

    const existing = await db.category.findUnique({ where: { slug: finalSlug } })
    if (existing) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: `Slug "${finalSlug}" is already in use` },
        { status: 400 }
      )
    }

    const category = await db.category.create({
      data: {
        name,
        slug: finalSlug,
        description: description ?? null,
        image: image ?? null,
        parentId: parentId ?? null,
      },
    })

    revalidatePath('/')

    return NextResponse.json<ApiResponse<unknown>>(
      { success: true, data: category },
      { status: 201 }
    )
  } catch (error) {
    console.error('[ADMIN_CATEGORIES_POST]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}