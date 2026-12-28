'use client'
// src/app/(dashboard)/admin/orders/page.tsx

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import {
  Search, Download, ChevronLeft, ChevronRight,
  Filter, Eye, RefreshCw,
} from 'lucide-react'
import { ORDER_STATUSES, PAYMENT_METHODS } from '@/lib/constants'
import { formatPrice, PKR_CURRENCY } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────
interface Order {
  id: string
  orderNumber: string
  status: string
  paymentMethod: string
  paymentStatus: string
  total: number
  itemCount: number
  createdAt: string
  codConfirmed: boolean
  customerName: string
  customerEmail: string
  userId: string | null
}

interface Meta {
  total: number
  page: number
  limit: number
  totalPages: number
}

// ─── Badge helpers ────────────────────────────────────────────────────────────
const STATUS_BADGE: Record<string, string> = {
  PENDING:    'bg-yellow-50 text-yellow-800 border-yellow-200',
  CONFIRMED:  'bg-blue-50   text-blue-800   border-blue-200',
  PROCESSING: 'bg-purple-50 text-purple-800 border-purple-200',
  SHIPPED:    'bg-indigo-50 text-indigo-800 border-indigo-200',
  DELIVERED:  'bg-green-50  text-green-800  border-green-200',
  CANCELLED:  'bg-red-50    text-red-800    border-red-200',
  REFUNDED:   'bg-gray-50   text-gray-700   border-gray-200',
}

const PAYMENT_STATUS_BADGE: Record<string, string> = {
  PENDING:  'bg-yellow-50 text-yellow-700 border-yellow-200',
  PAID:     'bg-green-50  text-green-700  border-green-200',
  FAILED:   'bg-red-50    text-red-700    border-red-200',
  REFUNDED: 'bg-gray-50   text-gray-600   border-gray-200',
}

const PM_BADGE: Record<string, string> = {
  COD:          'bg-green-50   text-green-800   border-green-200',
  JAZZCASH:     'bg-red-50     text-red-800     border-red-200',
  EASYPAISA:    'bg-emerald-50 text-emerald-800 border-emerald-200',
  HBL_TRANSFER: 'bg-blue-50    text-blue-800    border-blue-200',
}

const PM_LABELS: Record<string, string> = {
  COD: 'COD', JAZZCASH: 'JazzCash', EASYPAISA: 'Easypaisa', HBL_TRANSFER: 'HBL',
}

const QUICK_TABS = [
  { key: '',            label: 'All Orders' },
  { key: 'cod-pending', label: 'Pending COD' },
  { key: 'hbl-pending', label: 'HBL Verify' },
  { key: 'shipped',     label: 'Shipped' },
  { key: 'issues',      label: 'Issues' },
]

// ─── CSV export ───────────────────────────────────────────────────────────────
function exportCSV(orders: Order[]) {
  const headers = ['Order #', 'Customer', 'Email', 'Items', 'Total (Rs.)', 'Payment', 'Status', 'Date']
  const rows = orders.map((o) => [
    o.orderNumber,
    o.customerName,
    o.customerEmail,
    o.itemCount,
    o.total,
    PM_LABELS[o.paymentMethod] ?? o.paymentMethod,
    o.status,
    new Date(o.createdAt).toLocaleDateString('en-PK'),
  ])
  const csv = [headers, ...rows].map((r) => r.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `orders-${Date.now()}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function AdminOrdersPage() {
  const router     = useRouter()
  const pathname   = usePathname()
  const searchParams = useSearchParams()

  const [orders, setOrders]   = useState<Order[]>([])
  const [meta, setMeta]       = useState<Meta>({ total: 0, page: 1, limit: 20, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch]   = useState(searchParams.get('search') ?? '')

  const activeFilter = searchParams.get('filter') ?? ''
  const page         = parseInt(searchParams.get('page') ?? '1')

  const buildQS = useCallback((updates: Record<string, string>) => {
    const p = new URLSearchParams(searchParams.toString())
    Object.entries(updates).forEach(([k, v]) => {
      if (v) p.set(k, v); else p.delete(k)
    })
    return p.toString()
  }, [searchParams])

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    try {
      const qs = new URLSearchParams(searchParams.toString())
      qs.set('page', String(page))
      const res  = await fetch(`/api/admin/orders?${qs}`)
      const json = await res.json()
      if (json.success) {
        setOrders(json.data.orders)
        setMeta(json.data.meta)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [searchParams, page])

  useEffect(() => { fetchOrders() }, [fetchOrders])

  function handleTabChange(key: string) {
    router.push(`${pathname}?${buildQS({ filter: key, page: '1' })}`)
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    router.push(`${pathname}?${buildQS({ search, page: '1' })}`)
  }

  return (
    <div className="p-4 md:p-6 pt-16 lg:pt-6 space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-gray-900">Orders</h1>
          <p className="text-xs text-gray-400">{meta.total.toLocaleString()} total orders</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchOrders}
            className="p-2 text-gray-500 hover:text-brand hover:bg-brand-muted rounded transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={() => exportCSV(orders)}
            className="flex items-center gap-1.5 border border-surface-border text-gray-600 text-xs font-semibold px-3 py-2 rounded-sm hover:border-brand hover:text-brand transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Quick filter tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1">
        {QUICK_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => handleTabChange(tab.key)}
            className={`flex-shrink-0 text-xs font-semibold px-3 py-1.5 rounded-sm border transition-colors ${
              activeFilter === tab.key
                ? 'bg-brand text-white border-brand'
                : 'bg-white text-gray-600 border-surface-border hover:border-brand hover:text-brand'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search bar */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Order # or customer email..."
            className="w-full pl-8 pr-3 py-1.5 text-xs border border-surface-border rounded-sm focus:outline-none focus:border-brand"
          />
        </div>
        <button
          type="submit"
          className="bg-brand text-white text-xs font-semibold px-3 py-1.5 rounded-sm hover:bg-brand-dark transition-colors"
        >
          Search
        </button>
        {(search || activeFilter) && (
          <button
            type="button"
            onClick={() => {
              setSearch('')
              router.push(pathname)
            }}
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
                <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2.5">Order #</th>
                <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2.5 hidden sm:table-cell">Customer</th>
                <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2.5">Date</th>
                <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2.5 hidden md:table-cell">Payment</th>
                <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2.5 hidden md:table-cell">Pay Status</th>
                <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2.5">Status</th>
                <th className="text-right text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2.5">Total</th>
                <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2.5"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-surface-border">
                    {Array.from({ length: 8 }).map((_, j) => (
                      <td key={j} className="px-3 py-2.5">
                        <div className="h-3 bg-gray-100 rounded animate-pulse w-20" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-xs text-gray-400">
                    <Filter className="w-6 h-6 mx-auto mb-2 text-gray-300" />
                    No orders found
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const statusInfo = ORDER_STATUSES[order.status as keyof typeof ORDER_STATUSES]
                  return (
                    <tr key={order.id} className="border-b border-surface-border hover:bg-surface-hover">
                      <td className="px-3 py-2.5">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-mono text-[10px] font-bold text-gray-900">
                            {order.orderNumber}
                          </span>
                          <span className="text-[10px] text-gray-400">{order.itemCount} item{order.itemCount !== 1 ? 's' : ''}</span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 hidden sm:table-cell">
                        <div>
                          <p className="text-xs font-semibold text-gray-900 truncate max-w-[120px]">
                            {order.customerName}
                          </p>
                          <p className="text-[10px] text-gray-400 truncate max-w-[120px]">
                            {order.customerEmail}
                          </p>
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="text-xs text-gray-600 whitespace-nowrap">
                          {new Date(order.createdAt).toLocaleDateString('en-PK', {
                            month: 'short', day: 'numeric',
                          })}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 hidden md:table-cell">
                        <span className={`inline-flex text-[9px] font-bold px-1.5 py-0.5 border rounded-sm ${PM_BADGE[order.paymentMethod] ?? ''}`}>
                          {PM_LABELS[order.paymentMethod] ?? order.paymentMethod}
                        </span>
                        {order.paymentMethod === 'COD' && !order.codConfirmed && (
                          <span className="ml-1 text-[9px] text-amber-600">⏳</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 hidden md:table-cell">
                        <span className={`inline-flex text-[9px] font-bold px-1.5 py-0.5 border rounded-sm ${PAYMENT_STATUS_BADGE[order.paymentStatus] ?? ''}`}>
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className={`inline-flex text-[9px] font-bold px-1.5 py-0.5 border rounded-sm ${STATUS_BADGE[order.status] ?? ''}`}>
                          {statusInfo?.label ?? order.status}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <span className="text-xs font-bold text-brand whitespace-nowrap">
                          {formatPrice(order.total, PKR_CURRENCY)}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="inline-flex items-center gap-1 text-[10px] text-brand font-semibold hover:text-brand-dark"
                        >
                          <Eye className="w-3 h-3" />
                          View
                        </Link>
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