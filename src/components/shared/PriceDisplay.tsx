// src/components/shared/PriceDisplay.tsx
'use client'

import { useCurrencyStore } from '@/store/currencyStore'
import { formatPrice } from '@/lib/utils'
import { PKR_CURRENCY } from '@/lib/constants'

interface PriceDisplayProps {
  price: number        // PKR amount
  comparePrice?: number | null
  size?: 'sm' | 'md' | 'lg'
  showSave?: boolean
}

export function PriceDisplay({
  price,
  comparePrice,
  size = 'sm',
  showSave = true,
}: PriceDisplayProps) {
  const selected = useCurrencyStore((s) => s.selected)

  const priceClass =
    size === 'lg'
      ? 'text-xl font-bold text-brand'
      : size === 'md'
        ? 'text-base font-bold text-brand'
        : 'text-sm font-bold text-brand'

  const comparePriceClass =
    size === 'lg'
      ? 'text-sm text-gray-400 line-through'
      : 'text-[10px] text-gray-400 line-through'

  const saveClass =
    size === 'lg'
      ? 'text-xs font-semibold text-green-600'
      : 'text-[10px] font-semibold text-green-600'

  // const savingPKR =
  //   comparePrice && comparePrice > price ? comparePrice - price : 0

  const hasValidComparePrice =
    typeof comparePrice === 'number' && comparePrice > price

  const savingPKR = hasValidComparePrice
    ? comparePrice - price
    : 0

  return (
    <div className="space-y-0.5">
      <div className="flex items-baseline gap-1.5 flex-wrap">
        <span className={priceClass}>{formatPrice(price, selected)}</span>
        {/* {comparePrice && comparePrice > price && (
          <span className={comparePriceClass}>
            {formatPrice(comparePrice, selected)}
          </span>
        )} */}
        {hasValidComparePrice && (
          <span className={comparePriceClass}>
            {formatPrice(comparePrice, selected)}
          </span>
        )}
      </div>
      {showSave && savingPKR > 0 && (
        <p className={saveClass}>
          You save {formatPrice(savingPKR, PKR_CURRENCY)}
        </p>
      )}
    </div>
  )
}