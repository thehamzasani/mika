// src/app/(dashboard)/admin/page.tsx
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import {
  TrendingUp,
  ShoppingBag,
  Package,
  Users,
  ExternalLink,
} from 'lucide-react'
import { StatsCard } from '@/components/admin/StatsCard'
import { ORDER_STATUSES } from '@/lib/constants'
import { formatPrice } from '@/lib/utils'
import { PKR_CURRENCY } from '@/lib/constants'

interface StatsData {
  todayRevenue:  number
  weekRevenue:   number
  monthRevenue:  number
  todayOrders:   number
  weekOrders:    number
  pendingOrders: number
  totalProducts: number
  totalCustomers: number
  ordersByStatus: { status: string; count: number; revenue: number }[]
  revenueByDay:   { date: string; revenue: number; orders: number }[]
  topProducts:    { id: string; name: string; sold: number; revenue: number; image: string }[]
  recentOrders:   {
    id:           string
    orderNumber:  string
    customerName: string
    total:        number
    status:       string
    createdAt:    string
  }[]
}

// PIE CHART colors for order statuses
const STATUS_COLORS: Record<string, string> = {
  PENDING:    '#d97706',
  CONFIRMED:  '#1557a0',
  PROCESSING: '#7c3aed',
  SHIPPED:    '#4f46e5',
  DELIVERED:  '#16a34a',
  CANCELLED:  '#ef4444',
  REFUNDED:   '#6b7280',
}

function formatRevenue(n: number): string {
  if (n >= 1_000_000) return `Rs. ${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000)     return `Rs. ${(n / 1_000).toFixed(0)}K`
  return `Rs. ${n.toLocaleString('en-PK')}`
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-PK', { month: 'short', day: 'numeric' })
}

// Custom recharts tooltip
function RevenueTooltip({ active, payload, label }: {
  active?: boolean
  payload?: { value: number }[]
  label?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-surface-border rounded shadow-md px-3 py-2 text-xs">
      <p className="text-gray-500 mb-0.5">{label}</p>
      <p className="font-bold text-brand">{formatRevenue(payload[0]?.value ?? 0)}</p>
    </div>
  )
}

export default function AdminDashboard() {
  const [stats, setStats]     = useState<StatsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/stats')
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setStats(d.data)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="p-4 md:p-6 pt-16 lg:pt-6 space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white border border-surface-border rounded p-4">
              <div className="h-3 w-20 bg-gray-200 rounded animate-pulse mb-3" />
              <div className="h-7 w-28 bg-gray-200 rounded animate-pulse mb-2" />
              <div className="h-3 w-16 bg-gray-100 rounded animate-pulse" />
            </div>
          ))}
        </div>
        <div className="bg-white border border-surface-border rounded p-4">
          <div className="h-4 w-32 bg-gray-200 rounded animate-pulse mb-4" />
          <div className="h-56 bg-gray-100 rounded animate-pulse" />
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="p-4 md:p-6 pt-16 lg:pt-6 text-center text-xs text-gray-400">
        Failed to load dashboard stats.
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 pt-16 lg:pt-6 space-y-4">

      {/* Page title */}
      <div>
        <h1 className="text-lg font-bold text-gray-900">Dashboard</h1>
        <p className="text-xs text-gray-400">Overview of your store performance</p>
      </div>

      {/* ── 4 Stat Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatsCard
          label="Revenue Today"
          value={formatRevenue(stats.todayRevenue)}
          change={`${stats.todayOrders} order${stats.todayOrders !== 1 ? 's' : ''}`}
          changeType="neutral"
          icon={TrendingUp}
          iconBg="#e8f0fb"
        />
        <StatsCard
          label="Orders This Week"
          value={stats.weekOrders.toLocaleString()}
          change={`Rs. ${Math.round(stats.weekRevenue).toLocaleString('en-PK')} revenue`}
          changeType="up"
          icon={ShoppingBag}
          iconBg="#e8f0fb"
        />
        <StatsCard
          label="Total Products"
          value={stats.totalProducts.toLocaleString()}
          change="Active products"
          changeType="neutral"
          icon={Package}
          iconBg="#e8f0fb"
        />
        <StatsCard
          label="Total Customers"
          value={stats.totalCustomers.toLocaleString()}
          change={`${stats.pendingOrders} pending order${stats.pendingOrders !== 1 ? 's' : ''}`}
          changeType={stats.pendingOrders > 0 ? 'down' : 'neutral'}
          icon={Users}
          iconBg="#e8f0fb"
        />
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue line chart — 2/3 width */}
        <div className="lg:col-span-2 bg-white border border-surface-border rounded p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-gray-900 pl-2.5 border-l-[3px] border-brand">
              Revenue (Last 30 Days)
            </h2>
            <span className="text-xs text-gray-400">
              Total: {formatRevenue(stats.monthRevenue)}
            </span>
          </div>

          {stats.revenueByDay.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-xs text-gray-400">
              No revenue data yet
            </div>
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={stats.revenueByDay}
                  margin={{ top: 4, right: 4, bottom: 0, left: 0 }}
                >
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDate}
                    tick={{ fontSize: 10, fill: '#9ca3af' }}
                    tickLine={false}
                    axisLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    tickFormatter={(v) => formatRevenue(v)}
                    tick={{ fontSize: 10, fill: '#9ca3af' }}
                    tickLine={false}
                    axisLine={false}
                    width={60}
                  />
                  <Tooltip content={<RevenueTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#1557a0"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4, fill: '#1557a0' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Orders by status pie — 1/3 width */}
        <div className="bg-white border border-surface-border rounded p-4">
          <h2 className="text-sm font-bold text-gray-900 pl-2.5 border-l-[3px] border-brand mb-4">
            Orders by Status
          </h2>

          {stats.ordersByStatus.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-xs text-gray-400">
              No orders yet
            </div>
          ) : (
            <>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.ordersByStatus}
                      dataKey="count"
                      nameKey="status"
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={65}
                      paddingAngle={2}
                    >
                      {stats.ordersByStatus.map((entry) => (
                        <Cell
                          key={entry.status}
                          fill={STATUS_COLORS[entry.status] ?? '#9ca3af'}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name) => [
                        `${value} orders`,
                        ORDER_STATUSES[name as keyof typeof ORDER_STATUSES]?.label ?? name,
                      ]}
                      contentStyle={{
                        fontSize: 11,
                        border: '1px solid #e2e8f0',
                        borderRadius: 4,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Custom HTML legend */}
              <div className="mt-2 space-y-1">
                {stats.ordersByStatus.slice(0, 5).map((entry) => {
                  const statusInfo = ORDER_STATUSES[entry.status as keyof typeof ORDER_STATUSES]
                  return (
                    <div key={entry.status} className="flex items-center justify-between text-[10px]">
                      <div className="flex items-center gap-1.5">
                        <div
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{ backgroundColor: STATUS_COLORS[entry.status] ?? '#9ca3af' }}
                        />
                        <span className="text-gray-600">
                          {statusInfo?.label ?? entry.status}
                        </span>
                      </div>
                      <span className="font-semibold text-gray-900">{entry.count}</span>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── Tables Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top Products */}
        <div className="bg-white border border-surface-border rounded">
          <div className="flex items-center justify-between px-4 py-3 border-b border-surface-border">
            <h2 className="text-sm font-bold text-gray-900 pl-2.5 border-l-[3px] border-brand">
              Top Products
            </h2>
            <Link
              href="/admin/products"
              className="text-[10px] text-brand font-semibold hover:text-brand-dark flex items-center gap-1"
            >
              View all <ExternalLink className="w-3 h-3" />
            </Link>
          </div>

          {stats.topProducts.length === 0 ? (
            <div className="py-8 text-center text-xs text-gray-400">
              No sales data yet
            </div>
          ) : (
            <div className="divide-y divide-surface-border">
              {stats.topProducts.map((product, i) => (
                <div key={product.id} className="flex items-center gap-3 px-4 py-2.5">
                  <span className="text-[10px] text-gray-400 w-4 flex-shrink-0">
                    {i + 1}
                  </span>
                  <div className="w-9 h-9 flex-shrink-0 border border-surface-border rounded bg-surface-hover overflow-hidden">
                    <Image
                      src={product.image}
                      alt={product.name}
                      width={36}
                      height={36}
                      className="object-contain w-full h-full p-0.5"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-900 truncate">
                      {product.name}
                    </p>
                    <p className="text-[10px] text-gray-400">
                      {product.sold} sold
                    </p>
                  </div>
                  <p className="text-xs font-bold text-brand flex-shrink-0">
                    {formatRevenue(product.revenue)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="bg-white border border-surface-border rounded">
          <div className="flex items-center justify-between px-4 py-3 border-b border-surface-border">
            <h2 className="text-sm font-bold text-gray-900 pl-2.5 border-l-[3px] border-brand">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-[10px] text-brand font-semibold hover:text-brand-dark flex items-center gap-1"
            >
              View all <ExternalLink className="w-3 h-3" />
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <div className="py-8 text-center text-xs text-gray-400">
              No orders yet
            </div>
          ) : (
            <div className="divide-y divide-surface-border">
              {stats.recentOrders.map((order) => {
                const statusInfo = ORDER_STATUSES[order.status as keyof typeof ORDER_STATUSES]
                return (
                  <div key={order.id} className="flex items-center gap-3 px-4 py-2.5">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-mono text-[10px] font-bold text-gray-900">
                          {order.orderNumber}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded-sm border ${statusInfo?.badgeClass ?? 'bg-gray-50 text-gray-700 border-gray-200'}`}
                        >
                          {statusInfo?.label ?? order.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-400 truncate">
                        {order.customerName}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs font-bold text-brand">
                        {formatPrice(order.total, PKR_CURRENCY)}
                      </p>
                      <p className="text-[9px] text-gray-400">
                        {new Date(order.createdAt).toLocaleDateString('en-PK', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="flex-shrink-0 text-[10px] text-brand font-semibold hover:text-brand-dark"
                      onClick={(e) => e.stopPropagation()}
                    >
                      View
                    </Link>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}