// src/components/product/CatalogFilters.tsx
'use client'

import { useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react'
import {
  CATALOG_SORTS,
  PRICE_BUCKETS,
  formatSizeLabel,
  type CatalogFacets,
} from '@/lib/catalog'

interface CatalogFiltersProps {
  facets: CatalogFacets
  totalResults: number
  /** Active category slug for the current page (from the route), if any */
  pageCategorySlug?: string
}

type PanelKey = 'age' | 'size' | 'color' | 'occasion' | 'price'

const PANEL_LABELS: Record<PanelKey, string> = {
  age: 'Age',
  size: 'Size',
  color: 'Color',
  occasion: 'Occasion',
  price: 'Price',
}

const pillBase =
  'inline-flex shrink-0 items-center justify-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream'
const pillIdle =
  'border border-outline-variant bg-white text-plum hover:bg-blush-tint'
const pillActive = 'border border-plum bg-plum text-cream'

export function CatalogFilters({
  facets,
  totalResults,
}: CatalogFiltersProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [openPanel, setOpenPanel] = useState<PanelKey | null>(null)

  const currentAge = searchParams.get('age') ?? ''
  const currentSize = searchParams.get('size') ?? ''
  const currentColor = searchParams.get('color') ?? ''
  const currentOccasion = searchParams.get('occasion') ?? ''
  const currentPrice = searchParams.get('price') ?? ''
  const currentCategory = searchParams.get('category') ?? ''
  const currentSort = searchParams.get('sort') ?? 'featured'

  const values: Record<PanelKey, string> = {
    age: currentAge,
    size: currentSize,
    color: currentColor,
    occasion: currentOccasion,
    price: currentPrice,
  }

  const activeLabels: string[] = []
  if (currentAge) activeLabels.push(`Age ${formatSizeLabel(currentAge)}`)
  if (currentSize) activeLabels.push(`Size ${formatSizeLabel(currentSize)}`)
  if (currentColor) activeLabels.push(currentColor)
  if (currentOccasion) {
    const occasion = facets.occasions.find((o) => o.slug === currentOccasion)
    activeLabels.push(occasion?.name ?? currentOccasion)
  }
  if (currentPrice) {
    const bucket = PRICE_BUCKETS.find((b) => b.value === currentPrice)
    activeLabels.push(bucket?.label ?? currentPrice)
  }
  if (currentCategory) {
    activeLabels.push('Category filter')
  }

  const hasFilters = activeLabels.length > 0

  function setParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('page')
    if (value) params.set(key, value)
    else params.delete(key)
    const qs = params.toString()
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }

  function toggleValue(key: PanelKey, value: string) {
    setParam(key, values[key] === value ? null : value)
  }

  function clearAll() {
    const params = new URLSearchParams()
    const sort = searchParams.get('sort')
    if (sort) params.set('sort', sort)
    const qs = params.toString()
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    setOpenPanel(null)
  }

  function clearCategoryFilter() {
    setParam('category', null)
  }

  return (
    <section className="flex flex-col gap-3">
      {/* Filter pill tabs */}
      <div className="flex items-center justify-between gap-3">
        <div
          className="no-scrollbar -mx-5 flex items-center gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-0"
          role="group"
          aria-label="Filter frocks"
        >
          <span className="hidden items-center gap-1.5 pr-1 text-xs font-bold text-outline sm:inline-flex">
            <SlidersHorizontal className="size-3.5" aria-hidden="true" />
            Filter
          </span>
          {(Object.keys(PANEL_LABELS) as PanelKey[]).map((key) => {
            const isOpen = openPanel === key
            const isSelected = Boolean(values[key])
            return (
              <button
                key={key}
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenPanel(isOpen ? null : key)}
                className={`${pillBase} ${
                  isSelected || isOpen ? pillActive : pillIdle
                }`}
              >
                <span>{PANEL_LABELS[key]}</span>
                {isSelected && (
                  <span
                    className="size-1.5 rounded-full bg-cream"
                    aria-hidden="true"
                  />
                )}
                <ChevronDown
                  className={`size-3.5 transition-transform duration-150 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            )
          })}
        </div>
      </div>

      {/* Expandable options panel */}
      {openPanel && (
        <div className="rounded-2xl border border-outline-variant/60 bg-white p-4 shadow-soft">
          {openPanel === 'age' && (
            <div className="flex flex-wrap gap-2">
              {facets.ages.map((age) => (
                <button
                  key={age.value}
                  type="button"
                  aria-pressed={currentAge === age.value}
                  onClick={() => toggleValue('age', age.value)}
                  className={`${pillBase} ${
                    currentAge === age.value ? pillActive : pillIdle
                  }`}
                >
                  {age.label} years
                </button>
              ))}
            </div>
          )}

          {openPanel === 'size' && (
            <div className="flex flex-wrap gap-2">
              {facets.sizes.map((size) => (
                <button
                  key={size.label}
                  type="button"
                  aria-pressed={currentSize === size.label}
                  onClick={() => toggleValue('size', size.label)}
                  className={`${pillBase} tabular-nums ${
                    currentSize === size.label ? pillActive : pillIdle
                  }`}
                >
                  {formatSizeLabel(size.label)}
                </button>
              ))}
            </div>
          )}

          {openPanel === 'color' && (
            <div className="flex flex-wrap gap-2">
              {facets.colors.map((color) => (
                <button
                  key={color.name}
                  type="button"
                  aria-pressed={currentColor === color.name}
                  onClick={() => toggleValue('color', color.name)}
                  className={`${pillBase} ${
                    currentColor === color.name ? pillActive : pillIdle
                  }`}
                >
                  <span
                    className="size-3 rounded-full border border-plum/15"
                    style={{ backgroundColor: color.hex }}
                    aria-hidden="true"
                  />
                  {color.name}
                </button>
              ))}
            </div>
          )}

          {openPanel === 'occasion' && (
            <div className="flex flex-wrap gap-2">
              {facets.occasions.map((occasion) => (
                <button
                  key={occasion.slug}
                  type="button"
                  aria-pressed={currentOccasion === occasion.slug}
                  onClick={() => toggleValue('occasion', occasion.slug)}
                  className={`${pillBase} ${
                    currentOccasion === occasion.slug ? pillActive : pillIdle
                  }`}
                >
                  {occasion.name}
                </button>
              ))}
            </div>
          )}

          {openPanel === 'price' && (
            <div className="flex flex-wrap gap-2">
              {PRICE_BUCKETS.map((bucket) => (
                <button
                  key={bucket.value}
                  type="button"
                  aria-pressed={currentPrice === bucket.value}
                  onClick={() => toggleValue('price', bucket.value)}
                  className={`${pillBase} tabular-nums ${
                    currentPrice === bucket.value ? pillActive : pillIdle
                  }`}
                >
                  {bucket.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Active filter summary + sort */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          {hasFilters ? (
            <>
              {currentCategory && (
                <button
                  type="button"
                  onClick={clearCategoryFilter}
                  className="inline-flex items-center gap-1 rounded-full bg-mint-tint px-3 py-1 text-xs font-bold text-mint-foreground transition-colors hover:bg-mint"
                >
                  {currentCategory}
                  <X className="size-3" aria-hidden="true" />
                  <span className="sr-only">Remove category filter</span>
                </button>
              )}
              {activeLabels
                .filter((label) => label !== 'Category filter')
                .map((label) => (
                  <span
                    key={label}
                    className="inline-flex items-center rounded-full bg-blush-tint px-3 py-1 text-xs font-bold text-plum"
                  >
                    {label}
                  </span>
                ))}
              <button
                type="button"
                onClick={clearAll}
                className="rounded-full px-2 py-1 text-xs font-bold text-rose-deep underline underline-offset-2 transition-colors hover:text-plum focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Clear
              </button>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-tint px-3 py-1 text-xs font-bold text-mint-foreground">
              <SlidersHorizontal className="size-3" aria-hidden="true" />
              {totalResults} {totalResults === 1 ? 'frock' : 'frocks'}
            </span>
          )}
        </div>

        <div className="shrink-0">
          <label htmlFor="catalog-sort" className="sr-only">
            Sort frocks
          </label>
          <select
            id="catalog-sort"
            value={currentSort}
            onChange={(e) =>
              setParam(
                'sort',
                e.target.value === 'featured' ? null : e.target.value
              )
            }
            className="rounded-full border border-outline-variant bg-white py-1.5 pl-3.5 pr-8 text-xs font-bold text-plum focus:border-plum focus:outline-none focus:ring-2 focus:ring-blush"
          >
            {CATALOG_SORTS.map((option) => (
              <option key={option.value} value={option.value}>
                Sort: {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  )
}
