'use client'
// src/app/(dashboard)/admin/customers/[id]/page.tsx

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { toast } from 'sonner'
import { ArrowLeft, Mail, Phone, MapPin, ShoppingBag, Star, Ban, CheckCircle } from 'lucide-react'
import { ORDER_STATUSES } from '@/lib/constants'
import { formatPrice, PKR_CURRENCY } from '@/lib/utils'

interface Address {
  id: string
  label: string
  street: string
  city: string
  province: string
  postalCode: string | null
  phone: string | null
  isDefault: boolean
}

interface Order {
  id: string
  orderNumber: string
  status: string
  paymentMethod: string
  paymentStatus: string
  total: number
  createdAt: string
  _count: { items: number }
}

interface Customer {
  id: string
  name: string | null
  email: string
  phone: string | null
  isActive: boolean
  createdAt: string
  totalSpent: number
  addresses: Address[]
  orders: Order[]
  _count: { orders: number; reviews: number }
}

const PM_LABELS: Record<string, string> = {
  COD: 'COD', JAZZCASH: 'JazzCash', EASYPAISA: 'Easypaisa', HBL_TRANSFER: 'HBL',
}

const STATUS_BADGE: Record<string, string> = {
  PENDING:    'bg-yellow-50 text-yellow-800 border-yellow-200',
  CONFIRMED:  'bg-blue-50   text-blue-800   border-blue-200',
  PROCESSING: 'bg-purple-50 text-purple-800 border-purple-200',
  SHIPPED:    'bg-indigo-50 text-indigo-800 border-indigo-200',
  DELIVERED:  'bg-green-50  text-green-800  border-green-200',
  CANCELLED:  'bg-red-50    text-red-800    border-red-200',
  REFUNDED:   'bg-gray-50   text-gray-700   border-gray-200',
}

function getInitials(name: string): string {
  return name.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()
}

export default function AdminCustomerDetailPage() {
  const { id } = useParams<{ id: string }>()

  const [customer, setCustomer] = useState<Customer | null>(null)
  const [loading, setLoading]   = useState(true)
  const [banning, setBanning]   = useState(false)

  useEffect(() => {
    fetch(`/api/admin/customers/${id}`)
      .then((r) => r.json())
      .then((d) => { if (d.success) setCustomer(d.data) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id])

  async function toggleBan() {
    if (!customer) return
    const action = customer.isActive ? 'ban' : 'unban'
    const confirm = window.confirm(
      `Are you sure you want to ${action} ${customer.name ?? customer.email}?`
    )
    if (!confirm) return

    setBanning(true)
    try {
      const res = await fetch(`/api/admin/customers/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !customer.isActive }),
      })
      const json = await res.json()
      if (json.success) {
        setCustomer((prev) => prev ? { ...prev, isActive: !prev.isActive } : prev)
        toast.success(`Customer ${action}ned successfully`)
      } else {
        toast.error(json.error ?? 'Failed to update')
      }
    } catch {
      toast.error('Network error')
    } finally {
      setBanning(false)
    }
  }

  if (loading) return (
    <div className="p-4 md:p-6 pt-16 lg:pt-6 space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="bg-white border border-surface-border rounded p-4">
          <div className="h-4 w-32 bg-gray-200 rounded animate-pulse mb-3" />
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, j) => (
              <div key={j} className="h-3 w-full bg-gray-100 rounded animate-pulse" />
            ))}
          </div>
        </div>
      ))}
    </div>
  )

  if (!customer) return (
    <div className="p-6 text-xs text-gray-400">Customer not found.</div>
  )

  return (
    <div className="p-4 md:p-6 pt-16 lg:pt-6 space-y-4 max-w-4xl">

      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/admin/customers" className="text-gray-400 hover:text-brand transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-lg font-bold text-gray-900">Customer Profile</h1>
      </div>

      {/* Profile card */}
      <div className="bg-white border border-surface-border rounded p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Avatar */}
            <div className="w-12 h-12 rounded-full bg-brand-light flex items-center justify-center text-brand text-base font-bold flex-shrink-0">
              {getInitials(customer.name ?? customer.email)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-gray-900">{customer.name ?? 'No name'}</h2>
                <span className={`text-[9px] font-bold px-1.5 py-0.5 border rounded-sm ${
                  customer.isActive
                    ? 'bg-green-50 text-green-800 border-green-200'
                    : 'bg-red-50 text-red-800 border-red-200'
                }`}>
                  {customer.isActive ? 'Active' : 'Banned'}
                </span>
              </div>
              <div className="flex items-center gap-3 mt-1 flex-wrap">
                <span className="flex items-center gap-1 text-xs text-gray-500">
                  <Mail className="w-3 h-3" /> {customer.email}
                </span>
                {customer.phone && (
                  <span className="flex items-center gap-1 text-xs text-gray-500">
                    <Phone className="w-3 h-3" /> {customer.phone}
                  </span>
                )}
              </div>
              <p className="text-[10px] text-gray-400 mt-1">
                Member since {new Date(customer.createdAt).toLocaleDateString('en-PK', {
                  year: 'numeric', month: 'long', day: 'numeric',
                })}
              </p>
            </div>
          </div>

          {/* Ban button */}
          <button
            onClick={toggleBan}
            disabled={banning}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-sm border transition-colors disabled:opacity-50 ${
              customer.isActive
                ? 'border-red-300 text-red-600 hover:bg-red-50'
                : 'border-green-300 text-green-600 hover:bg-green-50'
            }`}
          >
            {customer.isActive ? (
              <><Ban className="w-3.5 h-3.5" /> Ban Customer</>
            ) : (
              <><CheckCircle className="w-3.5 h-3.5" /> Unban Customer</>
            )}
          </button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-surface-border">
          <div className="text-center">
            <p className="text-base font-bold text-brand">{customer._count.orders}</p>
            <p className="text-[10px] text-gray-400">Total Orders</p>
          </div>
          <div className="text-center">
            <p className="text-base font-bold text-brand">
              {formatPrice(customer.totalSpent, PKR_CURRENCY)}
            </p>
            <p className="text-[10px] text-gray-400">Total Spent</p>
          </div>
          <div className="text-center">
            <p className="text-base font-bold text-brand">{customer._count.reviews}</p>
            <p className="text-[10px] text-gray-400">Reviews</p>
          </div>
        </div>
      </div>

      {/* Addresses */}
      {customer.addresses.length > 0 && (
        <div className="bg-white border border-surface-border rounded p-4">
          <h2 className="text-sm font-bold text-gray-900 border-b pb-2 mb-3 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-brand" /> Saved Addresses
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {customer.addresses.map((addr) => (
              <div key={addr.id} className={`border rounded p-3 text-xs ${
                addr.isDefault ? 'border-brand bg-brand-muted' : 'border-surface-border'
              }`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-gray-900">{addr.label}</span>
                  {addr.isDefault && (
                    <span className="text-[9px] bg-brand text-white px-1.5 py-0.5 rounded-sm font-bold">Default</span>
                  )}
                </div>
                <p className="text-gray-600">{addr.street}</p>
                <p className="text-gray-600">{addr.city}, {addr.province}</p>
                {addr.postalCode && <p className="text-gray-600">{addr.postalCode}</p>}
                {addr.phone && <p className="text-gray-500 mt-1">{addr.phone}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Order history */}
      <div className="bg-white border border-surface-border rounded overflow-hidden">
        <div className="px-4 py-3 border-b border-surface-border">
          <h2 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
            <ShoppingBag className="w-3.5 h-3.5 text-brand" /> Order History ({customer._count.orders})
          </h2>
        </div>
        {customer.orders.length === 0 ? (
          <div className="py-8 text-center text-xs text-gray-400">
            <ShoppingBag className="w-6 h-6 mx-auto mb-2 text-gray-200" />
            No orders yet
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-page border-b border-surface-border">
                  <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2.5">Order #</th>
                  <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2.5 hidden sm:table-cell">Date</th>
                  <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2.5 hidden md:table-cell">Payment</th>
                  <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2.5">Status</th>
                  <th className="text-right text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2.5">Total</th>
                  <th className="px-3 py-2.5"></th>
                </tr>
              </thead>
              <tbody>
                {customer.orders.map((order) => {
                  const statusInfo = ORDER_STATUSES[order.status as keyof typeof ORDER_STATUSES]
                  return (
                    <tr key={order.id} className="border-b border-surface-border last:border-0 hover:bg-surface-hover">
                      <td className="px-3 py-2.5">
                        <div>
                          <span className="font-mono text-[10px] font-bold text-gray-900">{order.orderNumber}</span>
                          <p className="text-[10px] text-gray-400">{order._count.items} item{order._count.items !== 1 ? 's' : ''}</p>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 hidden sm:table-cell">
                        <span className="text-xs text-gray-600">
                          {new Date(order.createdAt).toLocaleDateString('en-PK', { year:'numeric', month:'short', day:'numeric' })}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 hidden md:table-cell">
                        <span className="text-xs text-gray-600">{PM_LABELS[order.paymentMethod] ?? order.paymentMethod}</span>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 border rounded-sm ${STATUS_BADGE[order.status] ?? ''}`}>
                          {statusInfo?.label ?? order.status}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <span className="text-xs font-bold text-brand">
                          {formatPrice(Number(order.total), PKR_CURRENCY)}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="text-[10px] text-brand font-semibold hover:text-brand-dark"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Reviews count note */}
      {customer._count.reviews > 0 && (
        <div className="flex items-center gap-2 text-xs text-gray-500 bg-white border border-surface-border rounded p-3">
          <Star className="w-3.5 h-3.5 text-amber-400" />
          This customer has written {customer._count.reviews} review{customer._count.reviews !== 1 ? 's' : ''}.
          <Link href={`/admin/reviews?userId=${id}`} className="text-brand font-semibold hover:text-brand-dark underline">
            View reviews →
          </Link>
        </div>
      )}
    </div>
  )
}