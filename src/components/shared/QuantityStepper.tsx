// src/components/shared/QuantityStepper.tsx
'use client'

import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

interface QuantityStepperProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  size?: 'sm' | 'md'
  disabled?: boolean
  className?: string
}

/**
 * Pill-shaped quantity stepper shared by product detail, bag and checkout.
 */
export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  size = 'md',
  disabled = false,
  className,
}: QuantityStepperProps) {
  const clamp = (next: number) => Math.min(max, Math.max(min, next))
  const buttonSize = size === 'sm' ? 'size-9' : 'size-11'
  const iconSize = size === 'sm' ? 'size-3.5' : 'size-4'

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border border-outline-variant bg-white shadow-sm',
        disabled && 'opacity-50',
        className
      )}
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        onClick={() => onChange(clamp(value - 1))}
        disabled={disabled || value <= min}
        className={cn(
          'inline-flex items-center justify-center rounded-full text-plum transition-colors duration-150 hover:bg-blush-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-35',
          buttonSize
        )}
      >
        <Minus className={iconSize} />
      </button>

      <span
        aria-live="polite"
        aria-atomic="true"
        className={cn(
          'min-w-8 text-center font-bold tabular-nums text-plum',
          size === 'sm' ? 'text-sm' : 'text-base'
        )}
      >
        {value}
      </span>

      <button
        type="button"
        aria-label="Increase quantity"
        onClick={() => onChange(clamp(value + 1))}
        disabled={disabled || value >= max}
        className={cn(
          'inline-flex items-center justify-center rounded-full text-plum transition-colors duration-150 hover:bg-blush-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-35',
          buttonSize
        )}
      >
        <Plus className={iconSize} />
      </button>
    </div>
  )
}
