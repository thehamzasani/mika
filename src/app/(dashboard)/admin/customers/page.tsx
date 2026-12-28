'use client'
// src/app/(dashboard)/admin/customers/page.tsx

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { Search, ChevronLeft, ChevronRight, Eye, Users } from 'lucide-react'
import { formatPrice, PKR_CURRENCY } from '@/lib/utils'

interface Customer {
  id: string
  name: string
  email: string
  phone: string
  isActive: boolean
  createdAt: string
  orderCount: number
  totalSpent: number
}

interface Meta {
  total: number
  page: number
  limit: number
  totalPages: number
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
}

export default function AdminCustomersPage() {
  const router       = useRouter()
  const pathname     = usePathname()
  const searchParams = useSearchParams()

  const [customers, setCustomers] = useState<Customer[]>([])
  const [meta, setMeta]           = useState<Meta>({ total: 0, page: 1, limit: 20, totalPages: 0 })
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState(searchParams.get('search') ?? '')

  const page = parseInt(searchParams.get('page') ?? '1')

  const buildQS = useCallback(
    (updates: Record<string, string>) => {
      const p = new URLSearchParams(searchParams.toString())
      Object.entries(updates).forEach(([k, v]) => {
        if (v) p.set(k, v); else p.delete(k)
      })
      return p.toString()
    },
    [searchParams]
  )

  const fetchCustomers = useCallback(async () => {
    setLoading(true)
    try {
      const qs = new URLSearchParams(searchParams.toString())
      qs.set('page', String(page))
      const res  = await fetch(`/api/admin/customers?${qs}`)
      const json = await res.json()
      if (json.success) {
        setCustomers(json.data.customers)
        setMeta(json.data.meta)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [searchParams, page])

  useEffect(() => { fetchCustomers() }, [fetchCustomers])

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    router.push(`${pathname}?${buildQS({ search, page: '1' })}`)
  }

  return (
    <div className="p-4 md:p-6 pt-16 lg:pt-6 space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-gray-900">Customers</h1>
          <p className="text-xs text-gray-400">{meta.total.toLocaleString()} registered customers</p>
        </div>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name, email, or phone..."
            className="w-full pl-8 pr-3 py-1.5 text-xs border border-surface-border rounded-sm focus:outline-none focus:border-brand"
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
                <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2.5">Customer</th>
                <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2.5 hidden md:table-cell">Phone</th>
                <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2.5 hidden sm:table-cell">Joined</th>
                <th className="text-center text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2.5">Orders</th>
                <th className="text-right text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2.5 hidden sm:table-cell">Total Spent</th>
                <th className="text-center text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b border-surface-border">
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-3 py-2.5">
                        <div className="h-3 bg-gray-100 rounded animate-pulse w-20" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-xs text-gray-400">
                    <Users className="w-6 h-6 mx-auto mb-2 text-gray-300" />
                    No customers found
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} className="border-b border-surface-border hover:bg-surface-hover">
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-brand-light flex items-center justify-center text-brand text-[10px] font-bold flex-shrink-0">
                          {getInitials(c.name)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-gray-900 truncate max-w-[140px]">{c.name}</p>
                          <p className="text-[10px] text-gray-400 truncate max-w-[140px]">{c.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 hidden md:table-cell">
                      <span className="text-xs text-gray-600">{c.phone || '—'}</span>
                    </td>
                    <td className="px-3 py-2.5 hidden sm:table-cell">
                      <span className="text-xs text-gray-600">
                        {new Date(c.createdAt).toLocaleDateString('en-PK', { year:'numeric', month:'short', day:'numeric' })}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <span className="text-xs font-semibold text-gray-900">{c.orderCount}</span>
                    </td>
                    <td className="px-3 py-2.5 text-right hidden sm:table-cell">
                      <span className="text-xs font-bold text-brand">
                        {formatPrice(c.totalSpent, PKR_CURRENCY)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 border rounded-sm ${
                        c.isActive
                          ? 'bg-green-50 text-green-800 border-green-200'
                          : 'bg-red-50 text-red-800 border-red-200'
                      }`}>
                        {c.isActive ? 'Active' : 'Banned'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <Link
                        href={`/admin/customers/${c.id}`}
                        className="inline-flex items-center gap-1 text-[10px] text-brand font-semibold hover:text-brand-dark"
                      >
                        <Eye className="w-3 h-3" />
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {meta.totalPages > 1 && (
          <div className="flex items-center justify-between px-3 py-2.5 border-t border-surface-border bg-surface-page">
            <p className="text-xs text-gray-500">
              Showing {((meta.page - 1) * meta.limit) + 1}–{Math.min(meta.page * meta.limit, meta.total)} of {meta.total.toLocaleString()}
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => router.push(`${pathname}?${buildQS({ page: String(meta.page - 1) })}`)}
                disabled={meta.page <= 1}
                className="w-7 h-7 flex items-center justify-center border border-surface-border rounded-sm text-gray-500 hover:border-brand hover:text-brand disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              {Array.from({ length: Math.min(meta.totalPages, 5) }, (_, i) => {
                let p = i + 1
                if (meta.totalPages > 5) {
                  if (meta.page <= 3) p = i + 1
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
                className="w-7 h-7 flex items-center justify-center border border-surface-border rounded-sm text-gray-500 hover:border-brand hover:text-brand disabled:opacity-40 disabled:cursor-not-allowed"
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