// src/components/product/ProductGrid.tsx
import { ProductCard } from './ProductCard'
import type { ProductCardData } from '@/types'

interface ProductGridProps {
  products:   ProductCardData[]
  hasSidebar?: boolean
  cols?:       '4' | '5'
}

export function ProductGrid({ products, hasSidebar = false, cols }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-sm font-semibold text-gray-700 mb-1">No products found</p>
        <p className="text-xs text-gray-400">
          Try adjusting your filters or search query.
        </p>
      </div>
    )
  }

  const gridClass =
    cols === '5'
      ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2'
      : hasSidebar
      ? 'grid grid-cols-2 md:grid-cols-3 gap-2'
      : 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-2'

  return (
    <div className={gridClass}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}