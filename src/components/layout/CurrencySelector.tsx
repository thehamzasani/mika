// src/components/layout/CurrencySelector.tsx
'use client'

import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Check } from 'lucide-react'
import { useCurrencyStore } from '@/store/currencyStore'
import { CURRENCIES } from '@/lib/constants'

export function CurrencySelector() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const selected = useCurrencyStore((s) => s.selected)
  const setCurrency = useCurrencyStore((s) => s.setCurrency)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-white text-xs font-semibold"
        style={{
          background: 'rgba(255,255,255,0.12)',
          border: '1px solid rgba(255,255,255,0.25)',
        }}
        aria-label="Select currency"
        aria-expanded={open}
      >
        <span style={{ fontSize: 14 }}>{selected.flag}</span>
        <span>{selected.code}</span>
        <ChevronDown
          className={`w-3 h-3 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          className="absolute top-full right-0 mt-1 bg-white border border-surface-border rounded shadow-lg min-w-[168px] py-1"
          style={{ zIndex: 9999 }}
        >
          {CURRENCIES.map((currency) => (
            <button
              key={currency.code}
              onClick={() => {
                setCurrency(currency.code)
                setOpen(false)
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs hover:bg-brand-muted transition-colors ${
                selected.code === currency.code
                  ? 'bg-brand-muted text-brand'
                  : 'text-gray-700'
              }`}
            >
              <span style={{ fontSize: 14 }}>{currency.flag}</span>
              <span className="flex-1 text-left">
                <span className="font-semibold">{currency.code}</span>
                <span className="text-gray-400 ml-1">{currency.name}</span>
              </span>
              {selected.code === currency.code && (
                <Check className="w-3.5 h-3.5 text-brand flex-shrink-0" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}