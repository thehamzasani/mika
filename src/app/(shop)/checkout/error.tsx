// // src/app/(shop)/checkout/error.tsx
// 'use client'

// import Link from 'next/link'
// import { AlertTriangle } from 'lucide-react'
// import { useEffect } from 'react'

// export default function CheckoutError({
//   error,
//   reset,
// }: {
//   error: Error & { digest?: string }
//   reset: () => void
// }) {
//   useEffect(() => {
//     console.error('[Checkout error]', error)
//   }, [error])

//   return (
//     <main className="bg-surface-page min-h-screen pb-16 md:pb-0 flex items-center justify-center px-4">
//       <div className="max-w-md w-full bg-white border border-surface-border rounded p-6 text-center">
//         <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-3">
//           <AlertTriangle className="w-6 h-6 text-red-500" />
//         </div>
//         <h1 className="text-base font-bold text-gray-900 mb-2">Checkout Error</h1>
//         <p className="text-xs text-gray-500 mb-4">
//           Something went wrong during checkout. Your cart is safe.
//         </p>
//         <div className="flex gap-2">
//           <button
//             onClick={reset}
//             className="flex-1 border border-brand text-brand font-semibold text-sm py-2 rounded-sm hover:bg-brand-muted transition-colors"
//           >
//             Try Again
//           </button>
//           <Link
//             href="/cart"
//             className="flex-1 bg-brand text-white font-semibold text-sm py-2 rounded-sm hover:bg-brand-dark transition-colors text-center"
//           >
//             Return to Cart
//           </Link>
//         </div>
//       </div>
//     </main>
//   )
// }

// src/app/(shop)/checkout/error.tsx
'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertCircle, RefreshCw, ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function CheckoutError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error('Checkout error:', error)
  }, [error])

  return (
    <main className="bg-surface-page min-h-screen pb-16 md:pb-0 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
        </div>
        <h1 className="text-xl font-bold text-gray-900 mb-2">Checkout Error</h1>
        <p className="text-gray-500 text-sm mb-2">
          Something went wrong during checkout. Your cart is safe and no payment was processed.
        </p>
        <p className="text-gray-500 text-sm mb-6">
          Please try again or return to your cart.
        </p>
        {error.digest && (
          <p className="text-gray-400 text-xs mb-4 font-mono">Ref: {error.digest}</p>
        )}
        <div className="flex gap-3 justify-center">
          <Button onClick={reset} variant="outline" className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4" />
            Try Again
          </Button>
          <Button asChild className="bg-brand hover:bg-brand-dark text-white flex items-center gap-2">
            <Link href="/cart">
              <ShoppingCart className="w-4 h-4" />
              Return to Cart
            </Link>
          </Button>
        </div>
      </div>
    </main>
  )
}