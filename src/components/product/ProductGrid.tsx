// src/components/product/ProductGrid.tsx
import Link from 'next/link'
import { ProductCard } from './ProductCard'
import type { ProductCardData } from '@/types'

interface ProductGridProps {
  products: ProductCardData[]
  hasSidebar?: boolean
  cols?: '4' | '5'
}

export function ProductGrid({
  products,
  hasSidebar = false,
  cols,
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-outline-variant bg-white px-5 py-16 text-center">
        <p className="font-heading text-headline-md text-plum">
          No frocks found
        </p>
        <p className="mt-1.5 max-w-xs text-body-md text-muted-foreground">
          Try adjusting your filters or browse the full collection.
        </p>
        <Link
          href="/products"
          className="mt-5 inline-flex items-center justify-center rounded-full bg-blush px-5 py-2.5 text-label-lg text-plum transition-colors hover:bg-blush-tint"
        >
          Browse all frocks
        </Link>
      </div>
    )
  }

  const gridClass =
    cols === '5'
      ? 'grid grid-cols-2 items-stretch gap-4 sm:grid-cols-3 lg:grid-cols-5'
      : hasSidebar
        ? 'grid grid-cols-2 items-stretch gap-4 sm:grid-cols-3 xl:grid-cols-4'
        : 'grid grid-cols-2 items-stretch gap-4 sm:grid-cols-3 lg:grid-cols-4'

  return (
    <div className={gridClass}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}
