// src/app/(dashboard)/admin/reviews/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { toast } from 'sonner'
import {
  Star, CheckCircle, Trash2, ChevronLeft, ChevronRight,
  Filter, ShieldCheck,
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────
interface Review {
  id:         string
  rating:     number
  title:      string | null
  body:       string
  isVerified: boolean
  createdAt:  string
  product: {
    id:    string
    name:  string
    slug:  string
    image: string
  }
  user: {
    id:    string
    name:  string
    email: string
  }
}

interface Meta {
  total: number
  page: number
  limit: number
  totalPages: number
}

// ─── Stars ────────────────────────────────────────────────────────────────────
function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`w-3 h-3 ${i < rating ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`}
        />
      ))}
    </div>
  )
}

function getInitial(name: string): string {
  return name?.[0]?.toUpperCase() ?? '?'
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function AdminReviewsPage() {
  const router       = useRouter()
  const pathname     = usePathname()
  const searchParams = useSearchParams()

  const [reviews, setReviews]   = useState<Review[]>([])
  const [meta, setMeta]         = useState<Meta>({ total: 0, page: 1, limit: 20, totalPages: 0 })
  const [loading, setLoading]   = useState(true)
  const [processing, setProcessing] = useState<string | null>(null)

  // Filter state
  const [ratingFilter,   setRatingFilter]   = useState(searchParams.get('rating')   ?? '')
  const [verifiedFilter, setVerifiedFilter] = useState(searchParams.get('verified') ?? '')

  const page = parseInt(searchParams.get('page') ?? '1')

  const buildQS = useCallback(
    (updates: Record<string, string>) => {
      const p = new URLSearchParams(searchParams.toString())
      Object.entries(updates).forEach(([k, v]) => { if (v) p.set(k, v); else p.delete(k) })
      return p.toString()
    },
    [searchParams]
  )

  const fetchReviews = useCallback(async () => {
    setLoading(true)
    try {
      const qs = new URLSearchParams(searchParams.toString())
      qs.set('page', String(page))
      const res  = await fetch(`/api/admin/reviews?${qs}`)
      const json = await res.json()
      if (json.success) {
        setReviews(json.data.reviews)
        setMeta(json.data.meta)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [searchParams, page])

  useEffect(() => { fetchReviews() }, [fetchReviews])

  function applyFilters() {
    router.push(`${pathname}?${buildQS({
      rating:   ratingFilter,
      verified: verifiedFilter,
      page:     '1',
    })}`)
  }

  function clearFilters() {
    setRatingFilter('')
    setVerifiedFilter('')
    router.push(pathname)
  }

  async function toggleVerify(review: Review) {
    setProcessing(review.id)
    try {
      const res  = await fetch(`/api/admin/reviews/${review.id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ isVerified: !review.isVerified }),
      })
      const json = await res.json()
      if (json.success) {
        setReviews((prev) =>
          prev.map((r) => r.id === review.id ? { ...r, isVerified: !r.isVerified } : r)
        )
        toast.success(review.isVerified ? 'Unverified' : 'Review verified')
      } else {
        toast.error(json.error ?? 'Failed')
      }
    } catch {
      toast.error('Network error')
    } finally {
      setProcessing(null)
    }
  }

  async function deleteReview(review: Review) {
    if (!window.confirm(`Delete this review by ${review.user.name}? This cannot be undone.`)) return
    setProcessing(review.id)
    try {
      const res  = await fetch(`/api/admin/reviews/${review.id}`, { method: 'DELETE' })
      const json = await res.json()
      if (json.success) {
        setReviews((prev) => prev.filter((r) => r.id !== review.id))
        setMeta((prev) => ({ ...prev, total: prev.total - 1 }))
        toast.success('Review deleted')
      } else {
        toast.error(json.error ?? 'Failed')
      }
    } catch {
      toast.error('Network error')
    } finally {
      setProcessing(null)
    }
  }

  const hasFilters = ratingFilter || verifiedFilter

  return (
    <div className="p-4 md:p-6 pt-16 lg:pt-6 space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-plum">Reviews</h1>
          <p className="text-xs text-plum/55">{meta.total.toLocaleString()} total reviews</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-outline-variant rounded p-3 flex flex-wrap items-end gap-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-plum/65">
          <Filter className="w-3.5 h-3.5" />
          Filters
        </div>

        {/* Rating filter */}
        <div>
          <label className="text-[10px] font-semibold text-plum/65 uppercase tracking-wide block mb-1">Rating</label>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setRatingFilter('')}
              className={`text-[10px] font-semibold px-2 py-1 rounded-sm border transition-colors ${
                ratingFilter === ''
                  ? 'bg-rose-deep border-rose-deep text-white'
                  : 'border-outline-variant text-plum/75 hover:border-rose-deep'
              }`}
            >
              All
            </button>
            {[5, 4, 3, 2, 1].map((r) => (
              <button
                key={r}
                onClick={() => setRatingFilter(String(r))}
                className={`text-[10px] font-semibold px-2 py-1 rounded-sm border transition-colors flex items-center gap-0.5 ${
                  ratingFilter === String(r)
                    ? 'bg-rose-deep border-rose-deep text-white'
                    : 'border-outline-variant text-plum/75 hover:border-rose-deep'
                }`}
              >
                {r}<Star className="w-2.5 h-2.5" />
              </button>
            ))}
          </div>
        </div>

        {/* Verified filter */}
        <div>
          <label className="text-[10px] font-semibold text-plum/65 uppercase tracking-wide block mb-1">Verified</label>
          <div className="flex items-center gap-1">
            {[
              { value: '',      label: 'All' },
              { value: 'true',  label: 'Verified' },
              { value: 'false', label: 'Unverified' },
            ].map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setVerifiedFilter(value)}
                className={`text-[10px] font-semibold px-2 py-1 rounded-sm border transition-colors ${
                  verifiedFilter === value
                    ? 'bg-rose-deep border-rose-deep text-white'
                    : 'border-outline-variant text-plum/75 hover:border-rose-deep'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 ml-auto">
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="text-xs text-plum/65 hover:text-rose-deep underline"
            >
              Clear
            </button>
          )}
          <button
            onClick={applyFilters}
            className="bg-rose-deep text-white text-xs font-semibold px-3 py-1.5 rounded-sm hover:bg-plum transition-colors"
          >
            Apply
          </button>
        </div>
      </div>

      {/* Reviews table */}
      <div className="bg-white border border-outline-variant rounded overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-cream border-b border-outline-variant">
                {['Product', 'Customer', 'Rating', 'Review', 'Verified', 'Date', ''].map((h) => (
                  <th key={h} className="text-left text-xs font-bold text-plum/65 uppercase tracking-wide px-3 py-2.5 whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b border-outline-variant">
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-3 py-2.5">
                        <div className="h-3 bg-blush-tint/50 rounded animate-pulse w-16" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : reviews.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-xs text-plum/55">
                    <Star className="w-6 h-6 mx-auto mb-2 text-gray-200" />
                    No reviews found
                    {hasFilters && (
                      <> — <button onClick={clearFilters} className="text-rose-deep underline">clear filters</button></>
                    )}
                  </td>
                </tr>
              ) : (
                reviews.map((review) => (
                  <tr
                    key={review.id}
                    className={`border-b border-outline-variant hover:bg-blush-tint/40 ${
                      processing === review.id ? 'opacity-50 pointer-events-none' : ''
                    }`}
                  >
                    {/* Product */}
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2 max-w-[180px]">
                        <div className="w-8 h-8 flex-shrink-0 border border-outline-variant rounded bg-blush-tint/40 overflow-hidden">
                          <Image
                            src={review.product.image}
                            alt={review.product.name}
                            width={32} height={32}
                            className="w-full h-full object-contain p-0.5"
                          />
                        </div>
                        <Link
                          href={`/admin/products`}
                          className="text-[10px] font-semibold text-plum hover:text-rose-deep truncate leading-tight"
                        >
                          {review.product.name}
                        </Link>
                      </div>
                    </td>

                    {/* Customer */}
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <div className="w-6 h-6 rounded-full bg-rose-deep-light flex items-center justify-center text-rose-deep text-[10px] font-bold flex-shrink-0">
                          {getInitial(review.user.name)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-plum truncate max-w-[100px]">
                            {review.user.name}
                          </p>
                          <Link
                            href={`/admin/customers/${review.user.id}`}
                            className="text-[10px] text-plum/55 hover:text-rose-deep truncate max-w-[100px] block"
                          >
                            View profile
                          </Link>
                        </div>
                      </div>
                    </td>

                    {/* Rating */}
                    <td className="px-3 py-2.5">
                      <Stars rating={review.rating} />
                      <span className="text-[10px] text-plum/55">{review.rating}/5</span>
                    </td>

                    {/* Review body */}
                    <td className="px-3 py-2.5 max-w-[220px]">
                      {review.title && (
                        <p className="text-xs font-semibold text-plum truncate">{review.title}</p>
                      )}
                      <p className="text-[10px] text-plum/65 line-clamp-2 leading-relaxed">
                        {review.body}
                      </p>
                    </td>

                    {/* Verified */}
                    <td className="px-3 py-2.5">
                      {review.isVerified ? (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-green-700">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Verified
                        </span>
                      ) : (
                        <span className="text-[10px] text-plum/55">Unverified</span>
                      )}
                    </td>

                    {/* Date */}
                    <td className="px-3 py-2.5">
                      <span className="text-xs text-plum/65 whitespace-nowrap">
                        {new Date(review.createdAt).toLocaleDateString('en-PK', {
                          year: 'numeric', month: 'short', day: 'numeric',
                        })}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleVerify(review)}
                          title={review.isVerified ? 'Unverify' : 'Verify'}
                          className={`transition-colors ${
                            review.isVerified
                              ? 'text-green-600 hover:text-plum/55'
                              : 'text-plum/55 hover:text-green-600'
                          }`}
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteReview(review)}
                          title="Delete review"
                          className="text-plum/55 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {meta.totalPages > 1 && (
          <div className="flex items-center justify-between px-3 py-2.5 border-t border-outline-variant bg-cream">
            <p className="text-xs text-plum/65">
              {((meta.page - 1) * meta.limit) + 1}–{Math.min(meta.page * meta.limit, meta.total)} of {meta.total}
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => router.push(`${pathname}?${buildQS({ page: String(meta.page - 1) })}`)}
                disabled={meta.page <= 1}
                className="w-7 h-7 flex items-center justify-center border border-outline-variant rounded-sm text-plum/65 hover:border-rose-deep hover:text-rose-deep disabled:opacity-40"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              {Array.from({ length: Math.min(meta.totalPages, 5) }, (_, i) => {
                let p = i + 1
                if (meta.totalPages > 5) {
                  if (meta.page <= 3)                        p = i + 1
                  else if (meta.page >= meta.totalPages - 2) p = meta.totalPages - 4 + i
                  else                                        p = meta.page - 2 + i
                }
                return (
                  <button
                    key={p}
                    onClick={() => router.push(`${pathname}?${buildQS({ page: String(p) })}`)}
                    className={`w-7 h-7 text-xs rounded-sm border transition-colors ${
                      meta.page === p
                        ? 'bg-rose-deep border-rose-deep text-white font-semibold'
                        : 'border-outline-variant text-plum/75 hover:border-rose-deep hover:text-rose-deep'
                    }`}
                  >
                    {p}
                  </button>
                )
              })}
              <button
                onClick={() => router.push(`${pathname}?${buildQS({ page: String(meta.page + 1) })}`)}
                disabled={meta.page >= meta.totalPages}
                className="w-7 h-7 flex items-center justify-center border border-outline-variant rounded-sm text-plum/65 hover:border-rose-deep hover:text-rose-deep disabled:opacity-40"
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