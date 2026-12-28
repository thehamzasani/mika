// src/components/product/FilterDrawer.tsx
'use client'

import { useState } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { SlidersHorizontal, X } from 'lucide-react'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { RatingStars } from '@/components/shared/RatingStars'

interface CategoryNode {
  id: string
  name: string
  slug: string
  children: { id: string; name: string; slug: string }[]
}

interface Brand {
  id: string
  name: string
  slug: string
}

interface FilterDrawerProps {
  categories: CategoryNode[]
  brands: Brand[]
  totalResults: number
}

export function FilterDrawer({ categories, brands, totalResults }: FilterDrawerProps) {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const currentCategory = searchParams.get('category') ?? ''
  const currentBrands = searchParams.getAll('brand')
  const currentMinPrice = searchParams.get('minPrice') ?? ''
  const currentMaxPrice = searchParams.get('maxPrice') ?? ''
  const currentMinRating = searchParams.get('minRating') ?? ''
  const currentInStock = searchParams.get('inStock') === 'true'

  // Count active filters
  const activeCount = [
    currentCategory,
    ...currentBrands,
    currentMinPrice,
    currentMaxPrice,
    currentMinRating,
    currentInStock ? 'inStock' : '',
  ].filter(Boolean).length

  function updateParams(updates: Record<string, string | string[] | null>) {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('page')
    for (const [key, value] of Object.entries(updates)) {
      params.delete(key)
      if (value === null) continue
      if (Array.isArray(value)) {
        for (const v of value) params.append(key, v)
      } else if (value) {
        params.set(key, value)
      }
    }
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  function clearAll() {
    const params = new URLSearchParams()
    const sort = searchParams.get('sort')
    if (sort) params.set('sort', sort)
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  function toggleBrand(slug: string) {
    const next = currentBrands.includes(slug)
      ? currentBrands.filter((b) => b !== slug)
      : [...currentBrands, slug]
    updateParams({ brand: next.length > 0 ? next : null })
  }

  const ratingOptions = [
    { value: '4', label: '4★ & up' },
    { value: '3', label: '3★ & up' },
    { value: '2', label: '2★ & up' },
  ]

  const chipBase =
    'border rounded-full px-3 py-1 text-xs cursor-pointer transition-colors'
  const chipActive =
    'border-brand bg-brand-muted text-brand font-semibold'
  const chipInactive =
    'border-surface-border text-gray-600 hover:border-brand hover:text-brand'

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button className="flex items-center gap-1.5 border border-surface-border rounded-sm px-3 py-1.5 text-xs font-semibold text-gray-700 hover:border-brand hover:text-brand transition-colors bg-white">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Filters
          {activeCount > 0 && (
            <span className="bg-brand text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center leading-none">
              {activeCount}
            </span>
          )}
        </button>
      </SheetTrigger>

      <SheetContent side="bottom" className="rounded-t-xl max-h-[85vh] p-0 flex flex-col">
        {/* Handle */}
        <div className="w-9 h-1 bg-gray-300 rounded mx-auto mt-2.5 mb-0 flex-shrink-0" />

        {/* Header */}
        <SheetHeader className="flex flex-row items-center justify-between px-4 py-3 border-b border-gray-50 flex-shrink-0">
          <SheetTitle className="text-sm font-semibold text-gray-900">Filters</SheetTitle>
          {activeCount > 0 && (
            <button
              onClick={clearAll}
              className="text-xs text-brand font-semibold hover:text-brand-dark"
            >
              Clear all
            </button>
          )}
        </SheetHeader>

        {/* Scrollable content */}
        <div className="overflow-y-auto flex-1 pb-24">
          {/* Categories */}
          {categories.length > 0 && (
            <div className="px-4 py-3 border-b border-gray-50">
              <p className="text-[10px] font-bold text-brand uppercase tracking-wide mb-2">
                Category
              </p>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() =>
                      updateParams({
                        category: currentCategory === cat.slug ? null : cat.slug,
                      })
                    }
                    className={`${chipBase} ${
                      currentCategory === cat.slug ? chipActive : chipInactive
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
                {/* Sub-categories flat list */}
                {categories.flatMap((cat) => cat.children).map((child) => (
                  <button
                    key={child.id}
                    onClick={() =>
                      updateParams({
                        category: currentCategory === child.slug ? null : child.slug,
                      })
                    }
                    className={`${chipBase} ${
                      currentCategory === child.slug ? chipActive : chipInactive
                    }`}
                  >
                    {child.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Brands */}
          {brands.length > 0 && (
            <div className="px-4 py-3 border-b border-gray-50">
              <p className="text-[10px] font-bold text-brand uppercase tracking-wide mb-2">
                Brand
              </p>
              <div className="flex flex-wrap gap-1.5">
                {brands.map((brand) => (
                  <button
                    key={brand.id}
                    onClick={() => toggleBrand(brand.slug)}
                    className={`${chipBase} ${
                      currentBrands.includes(brand.slug) ? chipActive : chipInactive
                    }`}
                  >
                    {brand.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Price Range */}
          <div className="px-4 py-3 border-b border-gray-50">
            <p className="text-[10px] font-bold text-brand uppercase tracking-wide mb-2">
              Price (Rs.)
            </p>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min"
                value={currentMinPrice}
                onChange={(e) =>
                  updateParams({ minPrice: e.target.value || null })
                }
                className="w-full border border-gray-300 rounded-sm px-2 py-1.5 text-xs focus:outline-none focus:border-brand"
              />
              <span className="text-gray-400 text-xs flex-shrink-0">–</span>
              <input
                type="number"
                placeholder="Max"
                value={currentMaxPrice}
                onChange={(e) =>
                  updateParams({ maxPrice: e.target.value || null })
                }
                className="w-full border border-gray-300 rounded-sm px-2 py-1.5 text-xs focus:outline-none focus:border-brand"
              />
            </div>
          </div>

          {/* Rating */}
          <div className="px-4 py-3 border-b border-gray-50">
            <p className="text-[10px] font-bold text-brand uppercase tracking-wide mb-2">
              Rating
            </p>
            <div className="flex flex-wrap gap-1.5">
              {ratingOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() =>
                    updateParams({
                      minRating:
                        currentMinRating === opt.value ? null : opt.value,
                    })
                  }
                  className={`${chipBase} flex items-center gap-1.5 ${
                    currentMinRating === opt.value ? chipActive : chipInactive
                  }`}
                >
                  <RatingStars rating={Number(opt.value)} />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Availability */}
          <div className="px-4 py-3">
            <p className="text-[10px] font-bold text-brand uppercase tracking-wide mb-2">
              Availability
            </p>
            <button
              onClick={() =>
                updateParams({ inStock: currentInStock ? null : 'true' })
              }
              className={`${chipBase} ${currentInStock ? chipActive : chipInactive}`}
            >
              In Stock only
            </button>
          </div>
        </div>

        {/* Sticky footer */}
        <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-surface-border px-4 py-3">
          <button
            onClick={() => setOpen(false)}
            className="w-full bg-brand hover:bg-brand-dark text-white font-semibold text-sm py-2.5 rounded transition-colors"
          >
            Show {totalResults.toLocaleString()} Result{totalResults !== 1 ? 's' : ''}
          </button>
        </div>
      </SheetContent>
    </Sheet>
  )
}