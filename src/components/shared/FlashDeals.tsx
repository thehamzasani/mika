// src/components/shared/FlashDeals.tsx
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowRight, Zap } from 'lucide-react'
import { ProductCard } from '@/components/product/ProductCard'
import type { ProductCardData } from '@/types'

interface TimeLeft {
  hours:   number
  minutes: number
  seconds: number
}

function getTimeUntilMidnight(): TimeLeft {
  const now      = new Date()
  const midnight = new Date(now)
  midnight.setHours(24, 0, 0, 0)
  const diff = midnight.getTime() - now.getTime()
  return {
    hours:   Math.floor(diff / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
  }
}

function TimeBox({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="bg-brand-dark text-white text-sm sm:text-base font-bold w-9 sm:w-11 h-9 sm:h-11 flex items-center justify-center rounded-sm tabular-nums">
        {String(value).padStart(2, '0')}
      </div>
      <span className="text-[9px] text-brand-dark font-semibold mt-0.5 uppercase tracking-wide">
        {label}
      </span>
    </div>
  )
}

interface FlashDealsProps {
  deals: ProductCardData[]
}

export function FlashDeals({ deals }: FlashDealsProps) {
  // Initialize to null — no render on server, avoids hydration mismatch
  const [time, setTime] = useState<TimeLeft | null>(null)

  useEffect(() => {
    // Set initial time only on client after mount
    setTime(getTimeUntilMidnight())

    const timer = setInterval(() => {
      setTime(getTimeUntilMidnight())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  if (deals.length === 0) return null

  return (
    <section className="bg-brand-muted border border-brand/10 rounded p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-accent fill-accent" />
            <h2 className="text-base font-bold text-gray-900">
              Flash Deals
            </h2>
          </div>

          {/* Countdown — only renders after client mount */}
          {time && (
            <div className="flex items-center gap-1">
              <TimeBox value={time.hours}   label="HRS" />
              <span className="text-brand-dark font-bold text-sm mb-3">:</span>
              <TimeBox value={time.minutes} label="MIN" />
              <span className="text-brand-dark font-bold text-sm mb-3">:</span>
              <TimeBox value={time.seconds} label="SEC" />
            </div>
          )}

          {/* Skeleton shown on server / before mount */}
          {!time && (
            <div className="flex items-center gap-1">
              {['HRS', 'MIN', 'SEC'].map((label, i) => (
                <div key={label} className="flex items-center gap-1">
                  {i > 0 && <span className="text-brand-dark font-bold text-sm mb-3">:</span>}
                  <div className="flex flex-col items-center">
                    <div className="bg-brand-dark/20 w-9 sm:w-11 h-9 sm:h-11 rounded-sm animate-pulse" />
                    <span className="text-[9px] text-brand-dark font-semibold mt-0.5 uppercase tracking-wide">
                      {label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <Link
          href="/products?sort=discount"
          className="text-xs font-semibold text-brand flex items-center gap-1 hover:text-brand-dark"
        >
          View all <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Products grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
        {deals.slice(0, 5).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  )
}