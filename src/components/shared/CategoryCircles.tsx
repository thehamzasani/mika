// src/components/shared/CategoryCircles.tsx
import Link from 'next/link'
import Image from 'next/image'
import { db } from '@/lib/db'
import { getProductImage } from '@/lib/utils'

async function getCategories() {
  return db.category.findMany({
    where:   { parentId: null },
    orderBy: { name: 'asc' },
    take:    8,
    select: {
      id:       true,
      name:     true,
      slug:     true,
      image:    true,
      _count:   { select: { products: { where: { isActive: true } } } },
    },
  })
}

export async function CategoryCircles() {
  let categories: Awaited<ReturnType<typeof getCategories>> = []

  try {
    categories = await getCategories()
  } catch {
    return null
  }

  if (categories.length === 0) return null

  return (
    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
      {categories.map((cat) => (
        <Link
          key={cat.id}
          href={`/category/${cat.slug}`}
          className="flex flex-col items-center gap-2 cursor-pointer group"
        >
          {/* Circle */}
          <div className="w-14 h-14 sm:w-16 sm:h-16 lg:w-18 lg:h-18 rounded-full border-2 border-surface-border bg-brand-muted overflow-hidden flex items-center justify-center group-hover:border-brand transition-colors duration-150 flex-shrink-0">
            <Image
              src={getProductImage(cat.image ? [cat.image] : [])}
              alt={cat.name}
              width={72}
              height={72}
              className="object-contain p-2 w-full h-full"
            />
          </div>

          {/* Label */}
          <div className="text-center">
            <p className="text-[10px] font-semibold text-gray-700 leading-tight line-clamp-2 group-hover:text-brand transition-colors">
              {cat.name}
            </p>
            <p className="text-[9px] text-gray-400 mt-0.5">
              {cat._count.products}
            </p>
          </div>
        </Link>
      ))}
    </div>
  )
}