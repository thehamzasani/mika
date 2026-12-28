// src/components/shared/BrandLogos.tsx
import Link from 'next/link'
import Image from 'next/image'
import { db } from '@/lib/db'

async function getBrands() {
  return db.brand.findMany({
    orderBy: { name: 'asc' },
    take:    8,
    select:  { id: true, name: true, slug: true, logo: true },
  })
}

export async function BrandLogos() {
  let brands: Awaited<ReturnType<typeof getBrands>> = []

  try {
    brands = await getBrands()
  } catch {
    return null
  }

  if (brands.length === 0) return null

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
      {brands.map((brand) => (
        <Link
          key={brand.id}
          href={`/products?brand=${brand.slug}`}
          className="flex items-center justify-center border border-surface-border rounded bg-white hover:border-brand transition-colors px-4 py-2.5 min-w-[80px] sm:min-w-[100px] h-12"
        >
          {brand.logo ? (
            <Image
              src={brand.logo}
              alt={brand.name}
              width={80}
              height={32}
              className="object-contain max-h-7 max-w-[80px]"
            />
          ) : (
            <span className="text-xs font-bold text-gray-600 uppercase tracking-wide">
              {brand.name}
            </span>
          )}
        </Link>
      ))}
    </div>
  )
}