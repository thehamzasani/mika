// src/components/shared/Chip.tsx
'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const chipVariants = cva(
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border font-bold transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-40 active:scale-[0.98]',
  {
    variants: {
      tone: {
        blush: 'border-blush/60 bg-blush-tint/60 text-plum hover:border-blush',
        mint: 'border-mint bg-mint-tint text-mint-foreground hover:border-mint/60',
        butter: 'border-butter bg-butter-tint text-butter-foreground hover:border-butter/60',
        plain: 'border-outline-variant bg-white text-plum hover:bg-blush-tint',
      },
      size: {
        sm: 'h-8 px-3.5 text-xs',
        md: 'h-10 px-5 text-sm',
      },
    },
    defaultVariants: {
      tone: 'plain',
      size: 'md',
    },
  }
)

export interface ChipProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof chipVariants> {
  selected?: boolean
}

/**
 * Selectable pill chip — used for age bubbles, size and colour filters.
 */
export const Chip = React.forwardRef<HTMLButtonElement, ChipProps>(
  ({ className, tone, size, selected = false, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      aria-pressed={selected}
      className={cn(
        chipVariants({ tone, size }),
        selected && 'border-plum bg-plum text-cream shadow-soft hover:border-plum',
        className
      )}
      {...props}
    />
  )
)
Chip.displayName = 'Chip'
