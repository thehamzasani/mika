// src/app/(dashboard)/admin/currencies/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { DollarSign, Save, AlertTriangle } from 'lucide-react'

interface ExchangeRate {
  id:        string
  currency:  string
  rate:      number
  symbol:    string
  flag:      string
  name:      string
  updatedAt: string
  updatedBy: string | null
}

// Sanity bounds for each currency (1 PKR = X)
const RATE_BOUNDS: Record<string, { min: number; max: number }> = {
  USD: { min: 0.001, max: 0.02  },
  AED: { min: 0.005, max: 0.08  },
  GBP: { min: 0.001, max: 0.015 },
}

function getRateWarning(currency: string, rate: number): string | null {
  const bounds = RATE_BOUNDS[currency]
  if (!bounds) return null
  if (rate < bounds.min) return `Rate seems too low for ${currency}`
  if (rate > bounds.max) return `Rate seems too high for ${currency}`
  return null
}

const PKR_ROW = {
  currency: 'PKR',
  rate:     1,
  symbol:   'Rs.',
  flag:     '🇵🇰',
  name:     'Pakistani Rupee',
}

export default function AdminCurrenciesPage() {
  const [rates, setRates]     = useState<ExchangeRate[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState(false)

  useEffect(() => {
    fetch('/api/admin/currencies')
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setRates(d.data.map((r: ExchangeRate) => ({ ...r, rate: Number(r.rate) })))
        }
      })
      .catch(() => toast.error('Failed to load exchange rates'))
      .finally(() => setLoading(false))
  }, [])

  function updateRate(currency: string, value: string) {
    const num = parseFloat(value)
    if (isNaN(num)) return
    setRates((prev) =>
      prev.map((r) => r.currency === currency ? { ...r, rate: num } : r)
    )
  }

  async function saveAll() {
    setSaving(true)
    try {
      const payload = rates.map((r) => ({ currency: r.currency, rate: r.rate }))
      const res  = await fetch('/api/admin/currencies', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ rates: payload }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success('Exchange rates updated successfully')
        // Refresh to get updated timestamps
        const refreshed = await fetch('/api/admin/currencies').then((r) => r.json())
        if (refreshed.success) {
          setRates(refreshed.data.map((r: ExchangeRate) => ({ ...r, rate: Number(r.rate) })))
        }
      } else {
        toast.error(json.error ?? 'Failed to save rates')
      }
    } catch {
      toast.error('Network error')
    } finally {
      setSaving(false)
    }
  }

  const hasWarning = rates.some((r) => r.currency !== 'PKR' && getRateWarning(r.currency, r.rate))

  if (loading) {
    return (
      <div className="p-4 md:p-6 pt-16 lg:pt-6 space-y-4">
        <div className="h-6 w-40 bg-gray-200 rounded animate-pulse" />
        <div className="bg-white border border-surface-border rounded p-4 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-10 bg-gray-100 rounded animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 pt-16 lg:pt-6 space-y-4 max-w-3xl">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-brand" />
          <div>
            <h1 className="text-lg font-bold text-gray-900">Exchange Rates</h1>
            <p className="text-xs text-gray-400">All prices stored in PKR. Rates below are for display conversion.</p>
          </div>
        </div>
        <button
          onClick={saveAll}
          disabled={saving}
          className="flex items-center gap-1.5 bg-brand text-white text-xs font-semibold px-4 py-2 rounded-sm hover:bg-brand-dark transition-colors disabled:opacity-50"
        >
          <Save className="w-3.5 h-3.5" />
          {saving ? 'Saving...' : 'Save All Rates'}
        </button>
      </div>

      {/* Warning */}
      {hasWarning && (
        <div className="bg-yellow-50 border border-yellow-200 rounded p-3 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800">
            One or more rates appear unrealistic. Please double-check before saving.
          </p>
        </div>
      )}

      {/* Rates table */}
      <div className="bg-white border border-surface-border rounded overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-surface-page border-b border-surface-border">
              <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wide px-4 py-2.5">Currency</th>
              <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wide px-4 py-2.5">1 PKR =</th>
              <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wide px-4 py-2.5 hidden sm:table-cell">Last Updated</th>
              <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wide px-4 py-2.5"></th>
            </tr>
          </thead>
          <tbody>
            {/* PKR row — always disabled */}
            <tr className="border-b border-surface-border bg-surface-page/50">
              <td className="px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">{PKR_ROW.flag}</span>
                  <div>
                    <p className="text-xs font-bold text-gray-900">{PKR_ROW.currency}</p>
                    <p className="text-[10px] text-gray-400">{PKR_ROW.name}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <input
                  type="number"
                  value="1.000000"
                  disabled
                  className="border border-surface-border rounded-sm px-2 py-1 text-xs w-28 bg-gray-50 text-gray-400 cursor-not-allowed"
                />
                <p className="text-[10px] text-gray-400 mt-1">Base currency — always 1.0000</p>
              </td>
              <td className="px-4 py-3 hidden sm:table-cell">
                <span className="text-xs text-gray-400">—</span>
              </td>
              <td className="px-4 py-3" />
            </tr>

            {/* Dynamic rates */}
            {rates.map((rate) => {
              const warning = getRateWarning(rate.currency, rate.rate)
              return (
                <tr key={rate.id} className="border-b border-surface-border last:border-0 hover:bg-surface-hover">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl">{rate.flag}</span>
                      <div>
                        <p className="text-xs font-bold text-gray-900">{rate.currency}</p>
                        <p className="text-[10px] text-gray-400">{rate.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <input
                        type="number"
                        step="0.000001"
                        min="0.000001"
                        value={rate.rate}
                        onChange={(e) => updateRate(rate.currency, e.target.value)}
                        className={`border rounded-sm px-2 py-1 text-xs w-28 focus:outline-none focus:border-brand ${
                          warning
                            ? 'border-amber-300 bg-amber-50'
                            : 'border-surface-border'
                        }`}
                      />
                      {warning && (
                        <p className="text-[10px] text-amber-600 mt-1 flex items-center gap-1">
                          <AlertTriangle className="w-2.5 h-2.5" /> {warning}
                        </p>
                      )}
                      <p className="text-[10px] text-gray-400 mt-1">
                        ≈ {rate.symbol}{rate.rate.toFixed(6)}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <div>
                      <p className="text-xs text-gray-600">
                        {new Date(rate.updatedAt).toLocaleDateString('en-PK', {
                          year: 'numeric', month: 'short', day: 'numeric',
                        })}
                      </p>
                      <p className="text-[10px] text-gray-400">
                        {new Date(rate.updatedAt).toLocaleTimeString('en-PK', {
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-[10px] text-gray-400">
                      1 {rate.currency} = Rs. {Math.round(1 / rate.rate).toLocaleString('en-PK')}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Info box */}
      <div className="bg-brand-muted border border-brand/20 rounded p-3 text-xs text-brand space-y-1">
        <p className="font-semibold">How rates work</p>
        <p className="text-brand/80">Changes take effect immediately for all new page loads. Customers currently browsing will see new rates within 5 minutes. Orders already placed are not affected — they store the rate used at time of purchase.</p>
      </div>
    </div>
  )
}