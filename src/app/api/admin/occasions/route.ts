// src/app/api/admin/occasions/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { z } from 'zod'
import { slugify } from '@/lib/utils'
import type { ApiResponse } from '@/types'

export const dynamic = 'force-dynamic'

const occasionCreateSchema = z.object({
  name: z.string().trim().min(1, 'Occasion name is required').max(80),
  slug: z.string().trim().min(1).max(80).regex(/^[a-z0-9-]+$/).optional(),
  description: z.string().trim().max(300).optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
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

    const occasions = await db.occasion.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    })

    return NextResponse.json<ApiResponse<unknown>>({ success: true, data: occasions })
  } catch (error) {
    console.error('[ADMIN_OCCASIONS_GET]', error)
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
    const parsed = occasionCreateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.errors[0]?.message ?? 'Validation failed' },
        { status: 400 }
      )
    }

    const { name, slug, description, sortOrder, isActive } = parsed.data
    const finalSlug = slug || slugify(name)

    const existing = await db.occasion.findUnique({ where: { slug: finalSlug } })
    if (existing) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: `Slug "${finalSlug}" is already in use` },
        { status: 400 }
      )
    }

    const occasion = await db.occasion.create({
      data: {
        name,
        slug: finalSlug,
        description: description || null,
        sortOrder,
        isActive,
      },
      include: { _count: { select: { products: true } } },
    })

    return NextResponse.json<ApiResponse<unknown>>(
      { success: true, data: occasion },
      { status: 201 }
    )
  } catch (error) {
    console.error('[ADMIN_OCCASIONS_POST]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
