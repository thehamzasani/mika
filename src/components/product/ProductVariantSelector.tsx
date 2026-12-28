// src/components/product/ProductVariantSelector.tsx
'use client'

import { formatPrice } from '@/lib/utils'
import { PKR_CURRENCY } from '@/lib/constants'

interface Variant {
  id: string
  name: string
  value: string
  priceModifier: number
  stock: number
  sku: string | null
  isActive: boolean
}

interface ProductVariantSelectorProps {
  variants: Variant[]
  selectedVariantId: string | null
  onSelect: (variant: Variant | null) => void
}

// Group variants by their name (e.g. "Color", "RAM", "Storage")
function groupVariants(variants: Variant[]): Record<string, Variant[]> {
  const groups: Record<string, Variant[]> = {}
  for (const v of variants) {
    if (!groups[v.name]) groups[v.name] = []
    groups[v.name].push(v)
  }
  return groups
}

// Detect if a variant group looks like a color group
const COLOR_NAMES = ['color', 'colour', 'رنگ']
function isColorGroup(name: string): boolean {
  return COLOR_NAMES.includes(name.toLowerCase())
}

// Map common color names to CSS colors
const COLOR_MAP: Record<string, string> = {
  black: '#1a1a1a',
  white: '#f5f5f5',
  silver: '#c0c0c0',
  gray: '#888888',
  grey: '#888888',
  red: '#ef4444',
  blue: '#3b82f6',
  green: '#22c55e',
  yellow: '#eab308',
  orange: '#f97316',
  purple: '#a855f7',
  pink: '#ec4899',
  gold: '#d4af37',
  rose: '#fb7185',
  blueberry: '#3b5998',
  'off-white': '#f5f5dc',
  'space gray': '#4a4a4a',
  'midnight green': '#2f4f4f',
  'pacific blue': '#006994',
  'sierra blue': '#5e8ea7',
}

function getSwatchColor(value: string): string {
  return COLOR_MAP[value.toLowerCase()] ?? '#888888'
}

export function ProductVariantSelector({
  variants,
  selectedVariantId,
  onSelect,
}: ProductVariantSelectorProps) {
  if (!variants || variants.length === 0) return null

  const groups = groupVariants(variants)

  function handleSelect(variant: Variant) {
    if (variant.stock === 0) return
    if (variant.id === selectedVariantId) {
      onSelect(null) // deselect
    } else {
      onSelect(variant)
    }
  }

  return (
    <div className="space-y-3">
      {Object.entries(groups).map(([groupName, groupVariants]) => {
        const isColor = isColorGroup(groupName)
        const selectedInGroup = groupVariants.find(
          (v) => v.id === selectedVariantId
        )

        return (
          <div key={groupName}>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-semibold text-gray-700">
                {groupName}:
              </span>
              {selectedInGroup && (
                <span className="text-xs text-brand font-semibold">
                  {selectedInGroup.value}
                  {selectedInGroup.priceModifier !== 0 && (
                    <span className="text-gray-500 font-normal ml-1">
                      ({selectedInGroup.priceModifier > 0 ? '+' : ''}
                      {formatPrice(selectedInGroup.priceModifier, PKR_CURRENCY)})
                    </span>
                  )}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {groupVariants.map((variant) => {
                const isSelected = variant.id === selectedVariantId
                const isOutOfStock = variant.stock === 0

                if (isColor) {
                  // Circular swatch for color variants
                  const swatchColor = getSwatchColor(variant.value)
                  return (
                    <button
                      key={variant.id}
                      onClick={() => handleSelect(variant)}
                      disabled={isOutOfStock}
                      title={
                        isOutOfStock
                          ? `${variant.value} — Out of stock`
                          : variant.value
                      }
                      className={`relative w-7 h-7 rounded-full border-2 transition-all ${
                        isSelected
                          ? 'border-brand ring-2 ring-brand ring-offset-1'
                          : 'border-transparent hover:border-gray-400'
                      } ${
                        isOutOfStock
                          ? 'opacity-40 cursor-not-allowed'
                          : 'cursor-pointer'
                      }`}
                      style={{ backgroundColor: swatchColor }}
                      aria-label={`Select ${variant.value}${isOutOfStock ? ' (Out of stock)' : ''}`}
                      aria-pressed={isSelected}
                    >
                      {isOutOfStock && (
                        <span
                          className="absolute inset-0 flex items-center justify-center"
                          aria-hidden="true"
                        >
                          <span
                            className="block w-full h-px bg-white/70 rotate-45 absolute"
                            style={{ top: '50%' }}
                          />
                        </span>
                      )}
                    </button>
                  )
                }

                // Pill button for non-color variants
                return (
                  <button
                    key={variant.id}
                    onClick={() => handleSelect(variant)}
                    disabled={isOutOfStock}
                    aria-pressed={isSelected}
                    className={`relative px-3 py-1.5 text-xs font-semibold border rounded-sm transition-all ${
                      isSelected
                        ? 'bg-brand text-white border-brand'
                        : isOutOfStock
                        ? 'border-gray-200 text-gray-400 bg-gray-50 opacity-50 cursor-not-allowed'
                        : 'border-surface-border text-gray-700 bg-white hover:border-brand hover:text-brand'
                    }`}
                  >
                    {isOutOfStock ? (
                      <span className="line-through">{variant.value}</span>
                    ) : (
                      variant.value
                    )}
                    {variant.priceModifier !== 0 && !isOutOfStock && (
                      <span
                        className={`ml-1 text-[10px] ${
                          isSelected ? 'text-white/80' : 'text-gray-400'
                        }`}
                      >
                        {variant.priceModifier > 0 ? '+' : ''}
                        {formatPrice(variant.priceModifier, PKR_CURRENCY)}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}