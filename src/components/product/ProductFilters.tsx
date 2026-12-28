// src/components/product/ProductFilters.tsx
'use client'

import { useState } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { ChevronDown, ChevronRight, X } from 'lucide-react'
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

interface ProductFiltersProps {
  categories: CategoryNode[]
  brands: Brand[]
  totalResults: number
}

export function ProductFilters({ categories, brands, totalResults }: ProductFiltersProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  // Track collapsed state for category groups
  const [collapsedCategories, setCollapsedCategories] = useState<Set<string>>(new Set())

  const currentCategory = searchParams.get('category') ?? ''
  const currentBrands = searchParams.getAll('brand')
  const currentMinPrice = searchParams.get('minPrice') ?? ''
  const currentMaxPrice = searchParams.get('maxPrice') ?? ''
  const currentMinRating = searchParams.get('minRating') ?? ''
  const currentInStock = searchParams.get('inStock') === 'true'

  const hasFilters =
    currentCategory ||
    currentBrands.length > 0 ||
    currentMinPrice ||
    currentMaxPrice ||
    currentMinRating ||
    currentInStock

  function updateParams(updates: Record<string, string | string[] | null>) {
    const params = new URLSearchParams(searchParams.toString())
    // Reset page when filters change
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

  function toggleCategory(parent: CategoryNode) {
    setCollapsedCategories((prev) => {
      const next = new Set(prev)
      if (next.has(parent.id)) next.delete(parent.id)
      else next.add(parent.id)
      return next
    })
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

  return (
    <aside className="bg-white border border-surface-border rounded p-3 sticky top-3 hidden md:block">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-gray-700">Filters</span>
        {hasFilters && (
          <button
            onClick={clearAll}
            className="flex items-center gap-1 text-[10px] text-brand hover:text-brand-dark font-semibold"
          >
            <X className="w-3 h-3" />
            Clear all
          </button>
        )}
      </div>

      {/* ── Categories ── */}
      {categories.length > 0 && (
        <div className="mb-4">
          <p className="text-[10px] font-bold text-brand uppercase tracking-wide border-b border-surface-border pb-1.5 mb-2">
            Category
          </p>
          <ul className="space-y-0.5">
            {categories.map((cat) => {
              const isExpanded = !collapsedCategories.has(cat.id)
              const isActive = currentCategory === cat.slug

              return (
                <li key={cat.id}>
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() =>
                        updateParams({ category: isActive ? null : cat.slug })
                      }
                      className={`flex-1 text-left text-xs py-1 transition-colors ${
                        isActive
                          ? 'text-brand font-semibold'
                          : 'text-gray-600 hover:text-brand'
                      }`}
                    >
                      {cat.name}
                    </button>
                    {cat.children.length > 0 && (
                      <button
                        onClick={() => toggleCategory(cat)}
                        className="p-1 text-gray-400 hover:text-brand"
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-3 h-3" />
                        ) : (
                          <ChevronRight className="w-3 h-3" />
                        )}
                      </button>
                    )}
                  </div>

                  {/* Sub-categories */}
                  {isExpanded && cat.children.length > 0 && (
                    <ul className="ml-3 space-y-0.5 mt-0.5">
                      {cat.children.map((child) => {
                        const isChildActive = currentCategory === child.slug
                        return (
                          <li key={child.id}>
                            <button
                              onClick={() =>
                                updateParams({
                                  category: isChildActive ? null : child.slug,
                                })
                              }
                              className={`w-full text-left text-xs py-0.5 transition-colors ${
                                isChildActive
                                  ? 'text-brand font-semibold'
                                  : 'text-gray-500 hover:text-brand'
                              }`}
                            >
                              {child.name}
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {/* ── Brands ── */}
      {brands.length > 0 && (
        <div className="mb-4">
          <p className="text-[10px] font-bold text-brand uppercase tracking-wide border-b border-surface-border pb-1.5 mb-2">
            Brand
          </p>
          <ul className="space-y-1.5">
            {brands.map((brand) => {
              const checked = currentBrands.includes(brand.slug)
              return (
                <li key={brand.id}>
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleBrand(brand.slug)}
                      className="w-3.5 h-3.5 accent-brand rounded-sm"
                    />
                    <span
                      className={`text-xs transition-colors ${
                        checked ? 'text-brand font-semibold' : 'text-gray-600 group-hover:text-brand'
                      }`}
                    >
                      {brand.name}
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {/* ── Price Range ── */}
      <div className="mb-4">
        <p className="text-[10px] font-bold text-brand uppercase tracking-wide border-b border-surface-border pb-1.5 mb-2">
          Price (Rs.)
        </p>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Min"
            value={currentMinPrice}
            onChange={(e) => updateParams({ minPrice: e.target.value || null })}
            className="w-full border border-gray-300 rounded-sm px-2 py-1 text-xs focus:outline-none focus:border-brand"
          />
          <span className="text-gray-400 text-xs">–</span>
          <input
            type="number"
            placeholder="Max"
            value={currentMaxPrice}
            onChange={(e) => updateParams({ maxPrice: e.target.value || null })}
            className="w-full border border-gray-300 rounded-sm px-2 py-1 text-xs focus:outline-none focus:border-brand"
          />
        </div>
      </div>

      {/* ── Rating ── */}
      <div className="mb-4">
        <p className="text-[10px] font-bold text-brand uppercase tracking-wide border-b border-surface-border pb-1.5 mb-2">
          Rating
        </p>
        <div className="space-y-1.5">
          {ratingOptions.map((opt) => (
            <label key={opt.value} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                name="rating"
                checked={currentMinRating === opt.value}
                onChange={() =>
                  updateParams({
                    minRating: currentMinRating === opt.value ? null : opt.value,
                  })
                }
                className="w-3.5 h-3.5 accent-brand"
              />
              <div className="flex items-center gap-1.5">
                <RatingStars rating={Number(opt.value)} />
                <span className="text-[10px] text-gray-600 group-hover:text-brand">
                  {opt.label}
                </span>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* ── Availability ── */}
      <div>
        <p className="text-[10px] font-bold text-brand uppercase tracking-wide border-b border-surface-border pb-1.5 mb-2">
          Availability
        </p>
        <label className="flex items-center gap-2 cursor-pointer group">
          <input
            type="checkbox"
            checked={currentInStock}
            onChange={(e) =>
              updateParams({ inStock: e.target.checked ? 'true' : null })
            }
            className="w-3.5 h-3.5 accent-brand rounded-sm"
          />
          <span className="text-xs text-gray-600 group-hover:text-brand">
            In Stock only
          </span>
        </label>
      </div>
    </aside>
  )
}