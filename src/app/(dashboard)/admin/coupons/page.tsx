// src/app/(dashboard)/admin/coupons/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { toast } from 'sonner'
import {
  Plus, Search, ChevronLeft, ChevronRight,
  Ticket, Trash2, Edit, ToggleLeft, ToggleRight,
} from 'lucide-react'
import { formatPrice, PKR_CURRENCY } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────
interface Coupon {
  id:             string
  code:           string
  type:           'PERCENTAGE' | 'FIXED'
  value:          number
  minOrderAmount: number | null
  maxDiscount:    number | null
  usageLimit:     number | null
  usedCount:      number
  isActive:       boolean
  expiresAt:      string | null
  createdAt:      string
}

interface Meta {
  total: number
  page: number
  limit: number
  totalPages: number
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function isExpired(expiresAt: string | null): boolean {
  if (!expiresAt) return false
  return new Date(expiresAt) < new Date()
}

function formatValue(type: 'PERCENTAGE' | 'FIXED', value: number): string {
  return type === 'PERCENTAGE' ? `${value}%` : `Rs. ${value.toLocaleString('en-PK')}`
}

function UsageBar({ used, limit }: { used: number; limit: number | null }) {
  if (!limit) {
    return (
      <span className="text-xs text-gray-500">
        {used} used <span className="text-gray-300">/ ∞</span>
      </span>
    )
  }
  const pct = Math.min(100, Math.round((used / limit) * 100))
  const color = pct >= 90 ? 'bg-red-400' : pct >= 60 ? 'bg-amber-400' : 'bg-green-500'
  return (
    <div className="space-y-1 min-w-[90px]">
      <div className="flex justify-between text-[10px] text-gray-500">
        <span>{used}/{limit}</span>
        <span>{pct}%</span>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function AdminCouponsPage() {
  const router       = useRouter()
  const pathname     = usePathname()
  const searchParams = useSearchParams()

  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [meta, setMeta]       = useState<Meta>({ total: 0, page: 1, limit: 20, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch]   = useState(searchParams.get('search') ?? '')
  const [toggling, setToggling] = useState<string | null>(null)

  const page = parseInt(searchParams.get('page') ?? '1')

  const buildQS = useCallback(
    (updates: Record<string, string>) => {
      const p = new URLSearchParams(searchParams.toString())
      Object.entries(updates).forEach(([k, v]) => { if (v) p.set(k, v); else p.delete(k) })
      return p.toString()
    },
    [searchParams]
  )

  const fetchCoupons = useCallback(async () => {
    setLoading(true)
    try {
      const qs = new URLSearchParams(searchParams.toString())
      qs.set('page', String(page))
      const res  = await fetch(`/api/admin/coupons?${qs}`)
      const json = await res.json()
      if (json.success) {
        setCoupons(json.data.coupons)
        setMeta(json.data.meta)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [searchParams, page])

  useEffect(() => { fetchCoupons() }, [fetchCoupons])

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    router.push(`${pathname}?${buildQS({ search, page: '1' })}`)
  }

  async function toggleActive(coupon: Coupon) {
    setToggling(coupon.id)
    try {
      const res = await fetch(`/api/admin/coupons/${coupon.id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ isActive: !coupon.isActive }),
      })
      const json = await res.json()
      if (json.success) {
        setCoupons((prev) =>
          prev.map((c) => c.id === coupon.id ? { ...c, isActive: !c.isActive } : c)
        )
        toast.success(`Coupon ${!coupon.isActive ? 'activated' : 'deactivated'}`)
      } else {
        toast.error(json.error ?? 'Failed to update')
      }
    } catch {
      toast.error('Network error')
    } finally {
      setToggling(null)
    }
  }

  async function deleteCoupon(coupon: Coupon) {
    if (!window.confirm(`Deactivate coupon "${coupon.code}"? This will soft-delete it.`)) return
    try {
      const res  = await fetch(`/api/admin/coupons/${coupon.id}`, { method: 'DELETE' })
      const json = await res.json()
      if (json.success) {
        setCoupons((prev) => prev.map((c) => c.id === coupon.id ? { ...c, isActive: false } : c))
        toast.success('Coupon deactivated')
      } else {
        toast.error(json.error ?? 'Failed')
      }
    } catch {
      toast.error('Network error')
    }
  }

  return (
    <div className="p-4 md:p-6 pt-16 lg:pt-6 space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-gray-900">Coupons</h1>
          <p className="text-xs text-gray-400">{meta.total.toLocaleString()} total coupons</p>
        </div>
        <Link
          href="/admin/coupons/new"
          className="flex items-center gap-1.5 bg-brand text-white text-xs font-semibold px-3 py-2 rounded-sm hover:bg-brand-dark transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          New Coupon
        </Link>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value.toUpperCase())}
            placeholder="Search code..."
            className="w-full pl-8 pr-3 py-1.5 text-xs border border-surface-border rounded-sm focus:outline-none focus:border-brand uppercase"
          />
        </div>
        <button
          type="submit"
          className="bg-brand text-white text-xs font-semibold px-3 py-1.5 rounded-sm hover:bg-brand-dark transition-colors"
        >
          Search
        </button>
        {search && (
          <button
            type="button"
            onClick={() => { setSearch(''); router.push(pathname) }}
            className="text-xs text-gray-500 hover:text-brand px-2 underline"
          >
            Clear
          </button>
        )}
      </form>

      {/* Table */}
      <div className="bg-white border border-surface-border rounded overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface-page border-b border-surface-border">
                {['Code', 'Type', 'Value', 'Min Order', 'Usage', 'Expiry', 'Status', ''].map((h) => (
                  <th key={h} className="text-left text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2.5 whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="border-b border-surface-border">
                    {Array.from({ length: 8 }).map((_, j) => (
                      <td key={j} className="px-3 py-2.5">
                        <div className="h-3 bg-gray-100 rounded animate-pulse w-16" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : coupons.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-xs text-gray-400">
                    <Ticket className="w-6 h-6 mx-auto mb-2 text-gray-200" />
                    No coupons found. <Link href="/admin/coupons/new" className="text-brand underline">Create one</Link>
                  </td>
                </tr>
              ) : (
                coupons.map((coupon) => {
                  const expired = isExpired(coupon.expiresAt)
                  return (
                    <tr
                      key={coupon.id}
                      className={`border-b border-surface-border hover:bg-surface-hover ${
                        !coupon.isActive ? 'opacity-50' : ''
                      }`}
                    >
                      {/* Code */}
                      <td className="px-3 py-2.5">
                        <span className="font-mono text-xs font-bold text-gray-900 bg-gray-50 border border-gray-200 px-2 py-0.5 rounded-sm">
                          {coupon.code}
                        </span>
                      </td>

                      {/* Type */}
                      <td className="px-3 py-2.5">
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 border rounded-sm ${
                          coupon.type === 'PERCENTAGE'
                            ? 'bg-purple-50 text-purple-800 border-purple-200'
                            : 'bg-blue-50 text-blue-800 border-blue-200'
                        }`}>
                          {coupon.type === 'PERCENTAGE' ? '%' : 'FIXED'}
                        </span>
                      </td>

                      {/* Value */}
                      <td className="px-3 py-2.5">
                        <span className="text-xs font-bold text-green-700">
                          {formatValue(coupon.type, coupon.value)}
                        </span>
                        {coupon.maxDiscount && (
                          <p className="text-[10px] text-gray-400">
                            max {formatPrice(coupon.maxDiscount, PKR_CURRENCY)}
                          </p>
                        )}
                      </td>

                      {/* Min Order */}
                      <td className="px-3 py-2.5 text-xs text-gray-600">
                        {coupon.minOrderAmount
                          ? formatPrice(coupon.minOrderAmount, PKR_CURRENCY)
                          : <span className="text-gray-300">—</span>}
                      </td>

                      {/* Usage */}
                      <td className="px-3 py-2.5">
                        <UsageBar used={coupon.usedCount} limit={coupon.usageLimit} />
                      </td>

                      {/* Expiry */}
                      <td className="px-3 py-2.5">
                        {coupon.expiresAt ? (
                          <span className={`text-xs ${expired ? 'text-red-600 font-semibold' : 'text-gray-600'}`}>
                            {expired && '⚠ '}
                            {new Date(coupon.expiresAt).toLocaleDateString('en-PK', {
                              year: 'numeric', month: 'short', day: 'numeric',
                            })}
                          </span>
                        ) : (
                          <span className="text-[10px] text-gray-300">No expiry</span>
                        )}
                      </td>

                      {/* Status toggle */}
                      <td className="px-3 py-2.5">
                        <button
                          onClick={() => toggleActive(coupon)}
                          disabled={toggling === coupon.id}
                          className="flex items-center gap-1 text-xs transition-colors disabled:opacity-50"
                        >
                          {coupon.isActive ? (
                            <><ToggleRight className="w-5 h-5 text-green-600" /><span className="text-green-700 font-semibold">Active</span></>
                          ) : (
                            <><ToggleLeft className="w-5 h-5 text-gray-400" /><span className="text-gray-500">Off</span></>
                          )}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/admin/coupons/${coupon.id}/edit`}
                            className="text-gray-400 hover:text-brand transition-colors"
                            title="Edit"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            onClick={() => deleteCoupon(coupon)}
                            className="text-gray-400 hover:text-red-500 transition-colors"
                            title="Deactivate"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {meta.totalPages > 1 && (
          <div className="flex items-center justify-between px-3 py-2.5 border-t border-surface-border bg-surface-page">
            <p className="text-xs text-gray-500">
              {((meta.page - 1) * meta.limit) + 1}–{Math.min(meta.page * meta.limit, meta.total)} of {meta.total}
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => router.push(`${pathname}?${buildQS({ page: String(meta.page - 1) })}`)}
                disabled={meta.page <= 1}
                className="w-7 h-7 flex items-center justify-center border border-surface-border rounded-sm text-gray-500 hover:border-brand hover:text-brand disabled:opacity-40"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              {Array.from({ length: Math.min(meta.totalPages, 5) }, (_, i) => {
                let p = i + 1
                if (meta.totalPages > 5) {
                  if (meta.page <= 3)                   p = i + 1
                  else if (meta.page >= meta.totalPages - 2) p = meta.totalPages - 4 + i
                  else p = meta.page - 2 + i
                }
                return (
                  <button
                    key={p}
                    onClick={() => router.push(`${pathname}?${buildQS({ page: String(p) })}`)}
                    className={`w-7 h-7 text-xs rounded-sm border transition-colors ${
                      meta.page === p
                        ? 'bg-brand border-brand text-white font-semibold'
                        : 'border-surface-border text-gray-600 hover:border-brand hover:text-brand'
                    }`}
                  >
                    {p}
                  </button>
                )
              })}
              <button
                onClick={() => router.push(`${pathname}?${buildQS({ page: String(meta.page + 1) })}`)}
                disabled={meta.page >= meta.totalPages}
                className="w-7 h-7 flex items-center justify-center border border-surface-border rounded-sm text-gray-500 hover:border-brand hover:text-brand disabled:opacity-40"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}