// src/app/api/admin/brands/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { z } from 'zod'
import { slugify } from '@/lib/utils'
import type { ApiResponse } from '@/types'

export const dynamic = 'force-dynamic'

const brandCreateSchema = z.object({
  name: z.string().min(1, 'Brand name is required').max(80),
  slug: z.string().min(1).max(80).regex(/^[a-z0-9-]+$/).optional(),
  logo: z.string().url().optional().nullable(),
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

    const brands = await db.brand.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json<ApiResponse<unknown>>({ success: true, data: brands })
  } catch (error) {
    console.error('[ADMIN_BRANDS_GET]', error)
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
    const parsed = brandCreateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.errors[0]?.message ?? 'Validation failed' },
        { status: 400 }
      )
    }

    const { name, slug, logo } = parsed.data
    const finalSlug = slug ?? slugify(name)

    const existing = await db.brand.findUnique({ where: { slug: finalSlug } })
    if (existing) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: `Slug "${finalSlug}" is already in use` },
        { status: 400 }
      )
    }

    const brand = await db.brand.create({
      data: { name, slug: finalSlug, logo: logo ?? null },
    })

    return NextResponse.json<ApiResponse<unknown>>(
      { success: true, data: brand },
      { status: 201 }
    )
  } catch (error) {
    console.error('[ADMIN_BRANDS_POST]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}