// src/app/api/categories/route.ts
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

export const revalidate = 600

interface CategoryNode {
  id: string
  name: string
  slug: string
  description: string | null
  image: string | null
  parentId: string | null
  productCount: number
  children: Omit<CategoryNode, 'children'>[]
}

export async function GET(): Promise<NextResponse> {
  try {
    const categories = await db.category.findMany({
      where: { parentId: null, isActive: true },
      orderBy: { name: 'asc' },
      include: {
        children: {
          where: { isActive: true },
          orderBy: { name: 'asc' },
          include: {
            _count: { select: { products: { where: { isActive: true } } } },
          },
        },
        _count: {
          select: { products: { where: { isActive: true } } },
        },
      },
    })

    const data: CategoryNode[] = categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      image: cat.image,
      parentId: cat.parentId,
      productCount: cat._count.products,
      children: cat.children.map((child) => ({
        id: child.id,
        name: child.name,
        slug: child.slug,
        description: child.description,
        image: child.image,
        parentId: child.parentId,
        productCount: child._count.products,
      })),
    }))

    return NextResponse.json<ApiResponse<CategoryNode[]>>({
      success: true,
      data,
    })
  } catch (error) {
    console.error('[GET /api/categories]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to fetch categories' },
      { status: 500 }
    )
  }
}