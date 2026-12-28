'use client'
// src/app/(dashboard)/admin/orders/[id]/page.tsx

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useParams } from 'next/navigation'
import { toast } from 'sonner'
import {
  ArrowLeft, User, MapPin, CreditCard, Package, Clock,
  CheckCircle, XCircle, Truck, ExternalLink, ImageIcon,
} from 'lucide-react'
import { ORDER_STATUSES } from '@/lib/constants'
import { formatPrice, getProductImage, PKR_CURRENCY } from '@/lib/utils'
import type { ShippingAddress } from '@/types'

// ─── Types ────────────────────────────────────────────────────────────────────
interface OrderItem {
  id: string
  name: string
  sku: string
  price: number
  quantity: number
  total: number
  variantId: string | null
  product: { id: string; name: string; slug: string; images: string[] }
}

interface StatusEntry {
  id: string
  status: string
  note: string | null
  createdBy: string | null
  createdAt: string
}

interface OrderDetail {
  id: string
  orderNumber: string
  status: string
  paymentMethod: string
  paymentStatus: string
  subtotal: number
  discount: number
  shippingCost: number
  total: number
  shippingAddress: ShippingAddress
  notes: string | null
  trackingNumber: string | null
  paymentProofImage: string | null
  codConfirmed: boolean
  codConfirmedAt: string | null
  codConfirmedBy: string | null
  createdAt: string
  guestEmail: string | null
  user: { id: string; name: string | null; email: string; phone: string | null; createdAt: string } | null
  items: OrderItem[]
  statusHistory: StatusEntry[]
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

const PM_LABELS: Record<string, string> = {
  COD: 'Cash on Delivery', JAZZCASH: 'JazzCash',
  EASYPAISA: 'Easypaisa', HBL_TRANSFER: 'HBL Bank Transfer',
}

const ALL_STATUSES = [
  'PENDING','CONFIRMED','PROCESSING','SHIPPED','DELIVERED','CANCELLED','REFUNDED',
] as const

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>()

  const [order, setOrder]             = useState<OrderDetail | null>(null)
  const [loading, setLoading]         = useState(true)
  const [saving, setSaving]           = useState(false)
  const [proofOpen, setProofOpen]     = useState(false)

  // Form state
  const [newStatus, setNewStatus]             = useState('')
  const [newPayStatus, setNewPayStatus]       = useState('')
  const [trackingNumber, setTrackingNumber]   = useState('')
  const [adminNote, setAdminNote]             = useState('')

  useEffect(() => {
    fetch(`/api/admin/orders/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setOrder(d.data)
          setNewStatus(d.data.status)
          setNewPayStatus(d.data.paymentStatus)
          setTrackingNumber(d.data.trackingNumber ?? '')
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id])

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status:         newStatus !== order?.status ? newStatus : undefined,
          paymentStatus:  newPayStatus !== order?.paymentStatus ? newPayStatus : undefined,
          trackingNumber: trackingNumber || null,
          adminNote:      adminNote || undefined,
        }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success('Order updated')
        setOrder((prev) => prev ? { ...prev, ...json.data } : prev)
        setAdminNote('')
      } else {
        toast.error(json.error ?? 'Failed to update')
      }
    } catch {
      toast.error('Network error')
    } finally {
      setSaving(false)
    }
  }

  async function handleCodConfirm() {
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentStatus: 'PAID', adminNote: 'COD confirmed and dispatched' }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success('COD order confirmed and dispatched')
        setOrder((prev) => prev ? { ...prev, codConfirmed: true, status: 'CONFIRMED', paymentStatus: 'PAID' } : prev)
        setNewStatus('CONFIRMED')
        setNewPayStatus('PAID')
      } else {
        toast.error(json.error ?? 'Failed')
      }
    } catch {
      toast.error('Network error')
    } finally {
      setSaving(false)
    }
  }

  async function handleHBLVerify(accept: boolean) {
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentStatus: accept ? 'PAID' : 'FAILED',
          status:        accept ? 'CONFIRMED' : 'CANCELLED',
          adminNote: accept ? 'HBL bank transfer verified' : 'HBL payment proof rejected',
        }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success(accept ? 'Payment verified' : 'Payment rejected')
        setOrder((prev) => prev ? {
          ...prev,
          paymentStatus: accept ? 'PAID' : 'FAILED',
          status:        accept ? 'CONFIRMED' : 'CANCELLED',
        } : prev)
      } else {
        toast.error(json.error ?? 'Failed')
      }
    } catch {
      toast.error('Network error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <OrderDetailSkeleton />
  if (!order)  return <div className="p-6 text-xs text-gray-400">Order not found.</div>

  const address  = order.shippingAddress as ShippingAddress
  const statusInfo = ORDER_STATUSES[order.status as keyof typeof ORDER_STATUSES]

  return (
    <div className="p-4 md:p-6 pt-16 lg:pt-6 space-y-4 max-w-5xl">

      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/admin/orders" className="text-gray-400 hover:text-brand transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-base font-bold text-gray-900 font-mono">{order.orderNumber}</h1>
            <span className={`text-[9px] font-bold px-1.5 py-0.5 border rounded-sm ${STATUS_BADGE[order.status] ?? ''}`}>
              {statusInfo?.label ?? order.status}
            </span>
            <span className="text-[9px] font-semibold text-gray-400">
              {new Date(order.createdAt).toLocaleString('en-PK')}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Left column — main content */}
        <div className="lg:col-span-2 space-y-4">

          {/* Customer info */}
          <div className="bg-white border border-surface-border rounded p-4">
            <h2 className="text-sm font-bold text-gray-900 border-b pb-2 mb-3 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-brand" /> Customer
            </h2>
            {order.user ? (
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{order.user.name ?? 'No name'}</p>
                  <p className="text-xs text-gray-500">{order.user.email}</p>
                  {order.user.phone && <p className="text-xs text-gray-500">{order.user.phone}</p>}
                  <p className="text-[10px] text-gray-400 mt-1">
                    Customer since {new Date(order.user.createdAt).toLocaleDateString('en-PK')}
                  </p>
                </div>
                <Link
                  href={`/admin/customers/${order.user.id}`}
                  className="flex items-center gap-1 text-[10px] text-brand font-semibold hover:text-brand-dark"
                >
                  Profile <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            ) : (
              <div>
                <p className="text-sm font-semibold text-gray-900">Guest Order</p>
                <p className="text-xs text-gray-500">{order.guestEmail}</p>
              </div>
            )}
          </div>

          {/* Items table */}
          <div className="bg-white border border-surface-border rounded overflow-hidden">
            <div className="px-4 py-3 border-b border-surface-border">
              <h2 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-brand" /> Items ({order.items.length})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-surface-page border-b border-surface-border">
                    <th className="text-left text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2">Product</th>
                    <th className="text-center text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2">Qty</th>
                    <th className="text-right text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2">Unit Price</th>
                    <th className="text-right text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id} className="border-b border-surface-border last:border-0">
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 flex-shrink-0 border border-surface-border rounded bg-surface-hover overflow-hidden">
                            <Image
                              src={getProductImage(item.product.images)}
                              alt={item.name}
                              width={36} height={36}
                              className="w-full h-full object-contain p-0.5"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-gray-900 truncate max-w-[180px]">{item.name}</p>
                            <p className="text-[10px] text-gray-400">SKU: {item.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-center text-xs text-gray-900">{item.quantity}</td>
                      <td className="px-3 py-2.5 text-right text-xs text-gray-900">
                        {formatPrice(Number(item.price), PKR_CURRENCY)}
                      </td>
                      <td className="px-3 py-2.5 text-right text-xs font-semibold text-gray-900">
                        {formatPrice(Number(item.total), PKR_CURRENCY)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Price breakdown */}
            <div className="px-4 py-3 border-t border-surface-border bg-surface-page space-y-1.5">
              <div className="flex justify-between text-xs text-gray-600">
                <span>Subtotal</span>
                <span>{formatPrice(Number(order.subtotal), PKR_CURRENCY)}</span>
              </div>
              {Number(order.discount) > 0 && (
                <div className="flex justify-between text-xs text-green-600">
                  <span>Discount</span>
                  <span>−{formatPrice(Number(order.discount), PKR_CURRENCY)}</span>
                </div>
              )}
              <div className="flex justify-between text-xs text-gray-600">
                <span>Delivery</span>
                <span>
                  {Number(order.shippingCost) === 0
                    ? <span className="text-green-600 font-semibold">FREE</span>
                    : formatPrice(Number(order.shippingCost), PKR_CURRENCY)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-gray-900 pt-1 border-t border-surface-border">
                <span>Total</span>
                <span className="text-brand">{formatPrice(Number(order.total), PKR_CURRENCY)}</span>
              </div>
            </div>
          </div>

          {/* Shipping address */}
          <div className="bg-white border border-surface-border rounded p-4">
            <h2 className="text-sm font-bold text-gray-900 border-b pb-2 mb-3 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-brand" /> Shipping Address
            </h2>
            <div className="text-xs text-gray-700 space-y-0.5">
              <p className="font-semibold text-gray-900">{address.fullName}</p>
              <p>{address.phone}</p>
              <p>{address.street}</p>
              <p>{address.city}, {address.province}</p>
              {address.postalCode && <p>{address.postalCode}</p>}
              <p>{address.country}</p>
            </div>
          </div>

          {/* Payment section */}
          <div className="bg-white border border-surface-border rounded p-4">
            <h2 className="text-sm font-bold text-gray-900 border-b pb-2 mb-3 flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-brand" /> Payment
            </h2>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-600">Method</span>
                <span className="text-xs font-semibold text-gray-900">{PM_LABELS[order.paymentMethod] ?? order.paymentMethod}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-600">Status</span>
                <span className={`text-[9px] font-bold px-1.5 py-0.5 border rounded-sm ${
                  order.paymentStatus === 'PAID'
                    ? 'bg-green-50 text-green-800 border-green-200'
                    : order.paymentStatus === 'FAILED'
                    ? 'bg-red-50 text-red-800 border-red-200'
                    : 'bg-yellow-50 text-yellow-800 border-yellow-200'
                }`}>
                  {order.paymentStatus}
                </span>
              </div>
            </div>

            {/* HBL proof */}
            {order.paymentMethod === 'HBL_TRANSFER' && (
              <div className="mt-3 pt-3 border-t border-surface-border space-y-2">
                {order.paymentProofImage ? (
                  <>
                    <button
                      onClick={() => setProofOpen(true)}
                      className="flex items-center gap-1.5 text-xs text-brand font-semibold hover:text-brand-dark"
                    >
                      <ImageIcon className="w-3.5 h-3.5" /> View Payment Proof
                    </button>
                    {order.paymentStatus === 'PENDING' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleHBLVerify(true)}
                          disabled={saving}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold py-1.5 rounded-sm transition-colors disabled:opacity-50"
                        >
                          <CheckCircle className="w-3.5 h-3.5 inline mr-1" />
                          Verify Payment
                        </button>
                        <button
                          onClick={() => handleHBLVerify(false)}
                          disabled={saving}
                          className="flex-1 bg-red-500 hover:bg-red-600 text-white text-xs font-semibold py-1.5 rounded-sm transition-colors disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5 inline mr-1" />
                          Reject
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-xs text-amber-600">⏳ Awaiting payment proof upload from customer</p>
                )}
              </div>
            )}

            {/* COD section */}
            {order.paymentMethod === 'COD' && (
              <div className="mt-3 pt-3 border-t border-surface-border">
                {order.codConfirmed ? (
                  <div className="flex items-center gap-1.5 text-xs text-green-700">
                    <CheckCircle className="w-3.5 h-3.5" />
                    COD confirmed
                    {order.codConfirmedAt && (
                      <span className="text-gray-400 ml-1">
                        {new Date(order.codConfirmedAt).toLocaleString('en-PK', { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' })}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-amber-600">⏳ Awaiting COD confirmation call</p>
                    <p className="text-[10px] text-gray-400">Only confirm after verifying customer phone number.</p>
                    <button
                      onClick={handleCodConfirm}
                      disabled={saving}
                      className="w-full bg-brand text-white text-xs font-semibold py-1.5 rounded-sm hover:bg-brand-dark transition-colors disabled:opacity-50"
                    >
                      <Truck className="w-3.5 h-3.5 inline mr-1" />
                      Confirm COD &amp; Dispatch
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Status timeline */}
          <div className="bg-white border border-surface-border rounded p-4">
            <h2 className="text-sm font-bold text-gray-900 border-b pb-2 mb-3 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-brand" /> Status Timeline
            </h2>
            {order.statusHistory.length === 0 ? (
              <p className="text-xs text-gray-400">No status history yet.</p>
            ) : (
              <ol className="relative border-l border-surface-border space-y-4 ml-2">
                {order.statusHistory.map((entry, i) => {
                  const info = ORDER_STATUSES[entry.status as keyof typeof ORDER_STATUSES]
                  return (
                    <li key={entry.id} className="ml-4 relative">
                      <div className={`absolute -left-6 w-3 h-3 rounded-full border-2 border-white ${
                        i === order.statusHistory.length - 1 ? 'bg-brand' : 'bg-gray-300'
                      }`} />
                      <div className="flex items-start gap-2 flex-wrap">
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 border rounded-sm ${STATUS_BADGE[entry.status] ?? ''}`}>
                          {info?.label ?? entry.status}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {new Date(entry.createdAt).toLocaleString('en-PK', {
                            month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'
                          })}
                        </span>
                      </div>
                      {entry.note && (
                        <p className="text-xs text-gray-600 mt-0.5">{entry.note}</p>
                      )}
                    </li>
                  )
                })}
              </ol>
            )}
          </div>
        </div>

        {/* Right column — update form */}
        <div className="space-y-4">

          {/* Update order form */}
          <div className="bg-white border border-surface-border rounded p-4 space-y-3">
            <h2 className="text-sm font-bold text-gray-900 border-b pb-2">Update Order</h2>

            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Order Status</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="border border-surface-border rounded-sm px-2 py-1.5 text-xs w-full focus:outline-none focus:border-brand"
              >
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {ORDER_STATUSES[s]?.label ?? s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Payment Status</label>
              <select
                value={newPayStatus}
                onChange={(e) => setNewPayStatus(e.target.value)}
                className="border border-surface-border rounded-sm px-2 py-1.5 text-xs w-full focus:outline-none focus:border-brand"
              >
                {['PENDING', 'PAID', 'FAILED', 'REFUNDED'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Tracking Number</label>
              <input
                type="text"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                placeholder="e.g. TCS-1234567890"
                className="border border-surface-border rounded-sm px-2 py-1.5 text-xs w-full focus:outline-none focus:border-brand"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Admin Note</label>
              <textarea
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                placeholder="Note added to timeline..."
                rows={2}
                className="border border-surface-border rounded-sm px-2 py-1.5 text-xs w-full focus:outline-none focus:border-brand resize-none"
              />
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full bg-brand text-white text-xs font-semibold py-2 rounded-sm hover:bg-brand-dark transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>

          {/* Order notes */}
          {order.notes && (
            <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
              <p className="text-[10px] font-bold text-yellow-800 mb-1">Customer Note</p>
              <p className="text-xs text-yellow-900">{order.notes}</p>
            </div>
          )}
        </div>
      </div>

      {/* Proof image modal */}
      {proofOpen && order.paymentProofImage && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setProofOpen(false)}
        >
          <div className="relative bg-white rounded p-2 max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setProofOpen(false)}
              className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-xs"
            >
              ✕
            </button>
            <p className="text-xs font-semibold text-gray-700 mb-2">Payment Proof</p>
            <Image
              src={order.paymentProofImage}
              alt="Payment proof"
              width={600}
              height={400}
              className="w-full object-contain rounded"
            />
          </div>
        </div>
      )}
    </div>
  )
}

function OrderDetailSkeleton() {
  return (
    <div className="p-4 md:p-6 pt-16 lg:pt-6 space-y-4">
      <div className="h-6 w-48 bg-gray-200 rounded animate-pulse" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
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
        <div className="bg-white border border-surface-border rounded p-4 h-48 animate-pulse" />
      </div>
    </div>
  )
}