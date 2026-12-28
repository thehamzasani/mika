// src/components/product/ProductVariantSelector.tsx
'use client'

import { formatSizeLabel } from '@/lib/catalog'
import type {
  StorefrontColor,
  StorefrontSize,
  StorefrontVariant,
} from '@/types'

interface ProductVariantSelectorProps {
  colors: StorefrontColor[]
  sizes: StorefrontSize[]
  variants: StorefrontVariant[]
  selectedColorId: string | null
  selectedSizeId: string | null
  onColorChange: (colorId: string) => void
  onSizeChange: (sizeId: string) => void
  onOpenSizeGuide: () => void
}

/**
 * Mika colour swatches + age-size pills.
 * Size pills are disabled when the selected colour has no stock for that size.
 */
export function ProductVariantSelector({
  colors,
  sizes,
  variants,
  selectedColorId,
  selectedSizeId,
  onColorChange,
  onSizeChange,
  onOpenSizeGuide,
}: ProductVariantSelectorProps) {
  const selectedColor = colors.find((c) => c.id === selectedColorId) ?? null

  function variantFor(size: StorefrontSize): StorefrontVariant | undefined {
    return variants.find(
      (v) =>
        v.colorId === selectedColorId &&
        (v.sizeId === size.id || v.value === size.label)
    )
  }

  function sizeAvailable(size: StorefrontSize): boolean {
    const match = variantFor(size)
    if (!match) return false
    return match.stock > 0
  }

  return (
    <div className="flex flex-col gap-5">
      {colors.length > 0 && (
        <div className="flex flex-col gap-2.5 border-t border-rose-deep/15 pt-4">
          <div className="flex items-center gap-2">
            <span className="text-title-sm font-bold text-plum">Colour:</span>
            <span className="text-body-md text-plum/75">
              {selectedColor?.name ?? 'Choose a colour'}
            </span>
          </div>
          <div
            className="flex flex-wrap items-center gap-3"
            role="group"
            aria-label="Select frock colour"
          >
            {colors.map((color) => {
              const isSelected = color.id === selectedColorId
              const anyStock = variants.some(
                (v) => v.colorId === color.id && v.stock > 0
              )
              return (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => onColorChange(color.id)}
                  aria-label={`${color.name}${anyStock ? '' : ' — out of stock'}`}
                  aria-pressed={isSelected}
                  title={color.name}
                  className={`relative inline-flex size-9 items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream active:scale-95 ${
                    isSelected
                      ? 'ring-2 ring-rose-deep ring-offset-2 ring-offset-cream'
                      : 'ring-1 ring-plum/20'
                  } ${anyStock ? '' : 'opacity-50'}`}
                >
                  <span
                    className="block size-full rounded-full border border-plum/10"
                    style={{ backgroundColor: color.hex }}
                    aria-hidden="true"
                  />
                </button>
              )
            })}
          </div>
        </div>
      )}

      {sizes.length > 0 && (
        <div className="flex flex-col gap-3 border-t border-rose-deep/15 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-title-sm font-bold text-plum">
              Select Age / Size
            </span>
            <button
              type="button"
              onClick={onOpenSizeGuide}
              className="inline-flex items-center gap-1 rounded-full text-sm font-bold text-rose-deep underline underline-offset-2 transition-colors hover:text-plum focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Find her size
            </button>
          </div>

          <div
            className="flex flex-wrap items-center gap-2.5"
            role="group"
            aria-label="Select age size"
          >
            {sizes.map((size) => {
              const available = colors.length === 0 || sizeAvailable(size)
              const isSelected = size.id === selectedSizeId
              return (
                <button
                  key={size.id}
                  type="button"
                  disabled={!available}
                  onClick={() => onSizeChange(size.id)}
                  aria-pressed={isSelected}
                  aria-label={`${formatSizeLabel(size.label)}${
                    available ? '' : ' — sold out'
                  }`}
                  className={`min-w-[4.5rem] rounded-full border px-4 py-2 text-sm font-bold tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream ${
                    isSelected
                      ? 'border-plum bg-plum text-cream'
                      : available
                        ? 'border-rose-deep/30 bg-white text-plum hover:border-rose-deep'
                        : 'cursor-not-allowed border-plum/10 bg-white/50 text-plum/35 line-through'
                  }`}
                >
                  {formatSizeLabel(size.label)}
                </button>
              )
            })}
          </div>

          {colors.length > 0 && !selectedColorId && (
            <p className="text-xs font-semibold text-muted-foreground">
              Pick a colour to see which sizes are in stock.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
