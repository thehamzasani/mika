// src/app/(shop)/checkout/error.tsx
'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertCircle, RefreshCw, ShoppingBag } from 'lucide-react'

interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function CheckoutError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error('Checkout error:', error)
  }, [error])

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-container items-center justify-center px-5 py-14 sm:px-6 lg:px-8">
      <div className="w-full max-w-md rounded-2xl border border-outline-variant bg-white p-6 text-center shadow-soft">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-blush-tint">
          <AlertCircle className="size-8 text-rose-deep" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-heading text-headline-md font-semibold text-plum">
          Checkout hit a snag
        </h1>
        <p className="mt-2 text-body-md text-muted-foreground">
          Something went wrong during checkout. Your bag is safe and no payment
          was processed.
        </p>
        {error.digest && (
          <p className="mt-2 font-mono text-xs text-outline">
            Ref: {error.digest}
          </p>
        )}
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-outline-variant bg-white px-5 py-2.5 text-label-lg text-plum transition-colors hover:bg-blush-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Try Again
          </button>
          <Link
            href="/bag"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-deep px-5 py-2.5 text-label-lg text-white transition-colors hover:bg-plum focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
          >
            <ShoppingBag className="size-4" aria-hidden="true" />
            Return to Bag
          </Link>
        </div>
      </div>
    </div>
  )
}
