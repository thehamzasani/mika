// src/components/shared/PriceDisplay.tsx
import { formatPrice } from '@/lib/utils'

interface PriceDisplayProps {
  price: number // PKR amount
  comparePrice?: number | null
  size?: 'sm' | 'md' | 'lg'
  showSave?: boolean
}

/**
 * Displays a price in Pakistani Rupees (Rs.). Mika is a PKR-only store.
 */
export function PriceDisplay({
  price,
  comparePrice,
  size = 'sm',
  showSave = true,
}: PriceDisplayProps) {
  const priceClass =
    size === 'lg'
      ? 'text-2xl font-bold text-plum'
      : size === 'md'
        ? 'text-lg font-bold text-plum'
        : 'text-sm font-bold text-plum'

  const comparePriceClass =
    size === 'lg'
      ? 'text-sm text-outline line-through'
      : 'text-xs text-outline line-through'

  const saveClass =
    size === 'lg'
      ? 'text-xs font-semibold text-status-success'
      : 'text-[11px] font-semibold text-status-success'

  const hasValidComparePrice =
    typeof comparePrice === 'number' && comparePrice > price

  const savingPKR = hasValidComparePrice ? comparePrice - price : 0

  return (
    <div className="space-y-0.5">
      <div className="flex items-baseline gap-1.5 flex-wrap">
        <span className={`${priceClass} tabular-nums`}>{formatPrice(price)}</span>
        {hasValidComparePrice && (
          <span className={`${comparePriceClass} tabular-nums`}>
            {formatPrice(comparePrice)}
          </span>
        )}
      </div>
      {showSave && savingPKR > 0 && (
        <p className={`${saveClass} tabular-nums`}>
          You save {formatPrice(savingPKR)}
        </p>
      )}
    </div>
  )
}
