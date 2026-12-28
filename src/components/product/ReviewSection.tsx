// src/components/product/ReviewSection.tsx
'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { toast } from 'sonner'
import { Loader2, Star } from 'lucide-react'
import { RatingStars } from '@/components/shared/RatingStars'
import { formatDate } from '@/lib/utils'

interface ReviewUser {
  id: string
  name: string
  image: string | null
  initial: string
}

interface Review {
  id: string
  rating: number
  title: string | null
  body: string
  isVerified: boolean
  createdAt: Date | string
  user: ReviewUser
}

interface ReviewSectionProps {
  productId: string
  avgRating: number
  reviewCount: number
  initialReviews: Review[]
}

export function ReviewSection({
  productId,
  avgRating,
  reviewCount,
  initialReviews,
}: ReviewSectionProps) {
  const { data: session } = useSession()
  const [reviews, setReviews] = useState<Review[]>(initialReviews)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(
    Math.ceil(reviewCount / 5)
  )
  const [isLoading, setIsLoading] = useState(false)
  const [ratingBreakdown, setRatingBreakdown] = useState<
Record<number, number>
  >({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 })

  // Review form state
  const [formRating, setFormRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [formTitle, setFormTitle] = useState('')
  const [formBody, setFormBody] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [alreadyReviewed, setAlreadyReviewed] = useState(false)
  const [purchaseRequired, setPurchaseRequired] = useState(false)

  // Load rating breakdown on mount
  useEffect(() => {
    fetch(`/api/reviews?productId=${productId}&limit=1`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.data.ratingBreakdown) {
          setRatingBreakdown(data.data.ratingBreakdown)
          setTotalPages(data.data.meta.totalPages)
        }
      })
      .catch(() => {})
  }, [productId])

  async function loadPage(p: number) {
    setIsLoading(true)
    try {
      const res = await fetch(
        `/api/reviews?productId=${productId}&page=${p}&limit=5`
      )
      const data = await res.json()
      if (data.success) {
        setReviews(data.data.reviews)
        setTotalPages(data.data.meta.totalPages)
        setRatingBreakdown(data.data.ratingBreakdown)
        setPage(p)
      }
    } catch {
      toast.error('Failed to load reviews')
    } finally {
      setIsLoading(false)
    }
  }

  async function handleSubmitReview() {
    if (formRating === 0) {
      setSubmitError('Please select a rating')
      return
    }
    if (formBody.trim().length < 10) {
      setSubmitError('Review must be at least 10 characters')
      return
    }

    setSubmitting(true)
    setSubmitError(null)

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          rating: formRating,
          title: formTitle.trim() || undefined,
          body: formBody.trim(),
        }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        if (res.status === 403) {
          setPurchaseRequired(true)
          setSubmitError(
            'You can only review products you have purchased and received.'
          )
        } else {
          setSubmitError(data.error ?? 'Failed to submit review')
        }
        return
      }

      setSubmitSuccess(true)
      setFormRating(0)
      setFormTitle('')
      setFormBody('')
      toast.success('Review submitted successfully!')
      // Reload page 1 to show the new review
      loadPage(1)
    } catch {
      setSubmitError('Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const totalRatings = Object.values(ratingBreakdown).reduce((a, b) => a + b, 0)

  return (
    <div className="bg-white border border-surface-border rounded p-4 md:p-6">
      <h2 className="text-base font-bold text-gray-900 pl-2.5 border-l-[3px] border-brand mb-4">
        Customer Reviews
      </h2>

      {/* Rating summary + breakdown */}
      <div className="flex flex-col sm:flex-row gap-4 pb-4 border-b border-surface-border mb-4">
        {/* Average rating */}
        <div className="flex flex-col items-center justify-center text-center sm:w-36 flex-shrink-0">
          <span className="text-4xl font-bold text-gray-900 leading-none mb-1">
            {reviewCount > 0 ? avgRating.toFixed(1) : '—'}
          </span>
          <RatingStars rating={avgRating} size="md" />
          <span className="text-xs text-gray-400 mt-1">
            {reviewCount.toLocaleString()} review{reviewCount !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Breakdown bars */}
        <div className="flex-1 space-y-1.5">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = ratingBreakdown[star] ?? 0
            const percent =
              totalRatings > 0
                ? Math.round((count / totalRatings) * 100)
                : 0
            return (
              <div key={star} className="flex items-center gap-2">
                <div className="flex items-center gap-0.5 w-10 flex-shrink-0">
                  <span className="text-[10px] text-gray-500">{star}</span>
                  <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                </div>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <span className="text-[10px] text-gray-400 w-8 text-right">
                  {count}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Review list */}
      {reviews.length === 0 ? (
        <div className="py-6 text-center">
          <p className="text-sm text-gray-500">No reviews yet</p>
          <p className="text-xs text-gray-400 mt-1">
            Be the first to review this product
          </p>
        </div>
      ) : (
        <div className="space-y-4 mb-4">
          {isLoading ? (
            <div className="flex justify-center py-6">
              <Loader2 className="w-5 h-5 animate-spin text-brand" />
            </div>
          ) : (
            reviews.map((review) => (
              <ReviewItem key={review.id} review={review} />
            ))
          )}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-1 mb-4">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => loadPage(p)}
              className={`w-7 h-7 text-xs rounded-sm border transition-colors ${
                p === page
                  ? 'bg-brand border-brand text-white font-semibold'
                  : 'border-surface-border text-gray-600 hover:border-brand hover:text-brand'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Write review form */}
      {session?.user && (
        <div className="border-t border-surface-border pt-4">
          <h3 className="text-sm font-bold text-gray-900 mb-3">
            Write a Review
          </h3>

          {submitSuccess ? (
            <div className="bg-green-50 border border-green-200 rounded p-3 text-xs text-green-700 font-semibold">
              ✓ Thank you for your review!
            </div>
          ) : alreadyReviewed ? (
            <div className="bg-blue-50 border border-blue-200 rounded p-3 text-xs text-blue-700">
              You have already reviewed this product.
            </div>
          ) : purchaseRequired ? (
            <div className="bg-yellow-50 border border-yellow-200 rounded p-3 text-xs text-yellow-700">
              <strong>Purchase required</strong> — You can only review products
              you have ordered and received.
            </div>
          ) : (
            <div className="space-y-3">
              {/* Star rating picker */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Your Rating <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFormRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="p-0.5 transition-transform hover:scale-110"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`w-6 h-6 transition-colors ${
                          star <= (hoverRating || formRating)
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                  {formRating > 0 && (
                    <span className="text-xs text-gray-500 ml-1">
                      {
                        ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][
                          formRating
                        ]
                      }
                    </span>
                  )}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Review Title
                </label>
                <input
                  type="text"
                  placeholder="Summarize your experience"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  maxLength={100}
                  className="w-full border border-surface-border rounded-sm px-3 py-2 text-xs focus:outline-none focus:border-brand placeholder:text-gray-400"
                />
              </div>

              {/* Body */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Your Review <span className="text-red-500">*</span>
                </label>
                <textarea
                  placeholder="Share your experience with this product (min 10 characters)"
                  value={formBody}
                  onChange={(e) => setFormBody(e.target.value)}
                  rows={4}
                  maxLength={2000}
                  className="w-full border border-surface-border rounded-sm px-3 py-2 text-xs focus:outline-none focus:border-brand placeholder:text-gray-400 resize-none"
                />
                <p className="text-[10px] text-gray-400 text-right mt-0.5">
                  {formBody.length}/2000
                </p>
              </div>

              {submitError && (
                <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
                  {submitError}
                </div>
              )}

              <button
                onClick={handleSubmitReview}
                disabled={submitting}
                className="flex items-center gap-2 bg-brand hover:bg-brand-dark text-white font-semibold text-sm px-4 py-2 rounded-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          )}
        </div>
      )}

      {!session?.user && (
        <div className="border-t border-surface-border pt-4 text-center">
          <p className="text-xs text-gray-500">
            <a href="/login" className="text-brand font-semibold hover:underline">
              Sign in
            </a>{' '}
            to write a review (purchase required)
          </p>
        </div>
      )}
    </div>
  )
}

// ── ReviewItem ────────────────────────────────────────────────────────────────

function ReviewItem({ review }: { review: Review }) {
  return (
    <div className="pb-4 border-b border-gray-50 last:border-b-0">
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div className="w-8 h-8 rounded-full bg-brand flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
          {review.user.initial}
        </div>

        <div className="flex-1 min-w-0">
          {/* Name + date */}
          <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-900">
                {review.user.name}
              </span>
              {review.isVerified && (
                <span className="text-[9px] font-bold bg-green-50 text-green-700 border border-green-200 px-1.5 py-0.5 rounded">
                  ✓ Verified Purchase
                </span>
              )}
            </div>
            <span className="text-[10px] text-gray-400">
              {formatDate(review.createdAt)}
            </span>
          </div>

          {/* Stars */}
          <div className="mb-1.5">
            <RatingStars rating={review.rating} />
          </div>

          {/* Title */}
          {review.title && (
            <p className="text-xs font-semibold text-gray-900 mb-0.5">
              {review.title}
            </p>
          )}

          {/* Body */}
          <p className="text-xs text-gray-600 leading-relaxed">{review.body}</p>
        </div>
      </div>
    </div>
  )
}