// src/app/api/admin/occasions/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { z } from 'zod'
import { slugify } from '@/lib/utils'
import { revalidatePath } from 'next/cache'
import type { ApiResponse } from '@/types'

export const dynamic = 'force-dynamic'

const occasionUpdateSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  slug: z.string().trim().min(1).max(80).regex(/^[a-z0-9-]+$/).optional(),
  description: z.string().trim().max(300).optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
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

    const existing = await db.occasion.findUnique({ where: { id: params.id } })
    if (!existing) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Occasion not found' },
        { status: 404 }
      )
    }

    const body: unknown = await request.json()
    const parsed = occasionUpdateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.errors[0]?.message ?? 'Validation failed' },
        { status: 400 }
      )
    }

    const { name, slug, description, sortOrder, isActive } = parsed.data

    let finalSlug = existing.slug
    if (slug) finalSlug = slug
    else if (name && name !== existing.name) finalSlug = slugify(name)

    if (finalSlug !== existing.slug) {
      const conflict = await db.occasion.findFirst({
        where: { slug: finalSlug, id: { not: params.id } },
      })
      if (conflict) {
        return NextResponse.json<ApiResponse<never>>(
          { success: false, error: `Slug "${finalSlug}" is already in use` },
          { status: 400 }
        )
      }
    }

    const occasion = await db.occasion.update({
      where: { id: params.id },
      data: {
        ...(name ? { name } : {}),
        slug: finalSlug,
        ...(description !== undefined ? { description: description || null } : {}),
        ...(sortOrder !== undefined ? { sortOrder } : {}),
        ...(isActive !== undefined ? { isActive } : {}),
      },
      include: { _count: { select: { products: true } } },
    })

    revalidatePath('/')
    revalidatePath('/products')
    revalidatePath('/admin/occasions')

    return NextResponse.json<ApiResponse<unknown>>({ success: true, data: occasion })
  } catch (error) {
    console.error('[ADMIN_OCCASION_PATCH]', error)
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

    const occasion = await db.occasion.findUnique({ where: { id: params.id } })
    if (!occasion) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Occasion not found' },
        { status: 404 }
      )
    }

    // ProductOccasion rows cascade-delete, products themselves are untouched
    await db.occasion.delete({ where: { id: params.id } })

    revalidatePath('/')
    revalidatePath('/products')
    revalidatePath('/admin/occasions')

    return NextResponse.json<ApiResponse<unknown>>({
      success: true,
      data: { message: 'Occasion deleted' },
    })
  } catch (error) {
    console.error('[ADMIN_OCCASION_DELETE]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
