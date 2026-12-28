// // src/app/(dashboard)/admin/error.tsx
// 'use client'

// import Link from 'next/link'
// import { AlertTriangle } from 'lucide-react'
// import { useEffect } from 'react'

// export default function AdminError({
//   error,
//   reset,
// }: {
//   error: Error & { digest?: string }
//   reset: () => void
// }) {
//   useEffect(() => {
//     console.error('[Admin error]', error)
//   }, [error])

//   return (
//     <div className="p-6 flex items-center justify-center min-h-[400px]">
//       <div className="max-w-md w-full bg-white border border-surface-border rounded p-6 text-center">
//         <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-3">
//           <AlertTriangle className="w-6 h-6 text-red-500" />
//         </div>
//         <h1 className="text-base font-bold text-gray-900 mb-2">Something went wrong</h1>
//         <p className="text-xs text-gray-500 mb-4">
//           An error occurred in the admin panel.
//         </p>
//         <div className="flex gap-2 justify-center">
//           <button
//             onClick={reset}
//             className="border border-brand text-brand font-semibold text-sm px-4 py-2 rounded-sm hover:bg-brand-muted transition-colors"
//           >
//             Try Again
//           </button>
//           <Link
//             href="/admin"
//             className="bg-brand text-white font-semibold text-sm px-4 py-2 rounded-sm hover:bg-brand-dark transition-colors"
//           >
//             Go to Dashboard
//           </Link>
//         </div>
//       </div>
//     </div>
//   )
// }

// src/app/(dashboard)/admin/error.tsx
'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertCircle, RefreshCw, LayoutDashboard } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function AdminError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error('Admin error:', error)
  }, [error])

  return (
    <div className="min-h-screen bg-surface-page flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
        </div>
        <h1 className="text-xl font-bold text-gray-900 mb-2">Admin Panel Error</h1>
        <p className="text-gray-500 text-sm mb-6">
          An error occurred in the admin panel. Please try again or go back to the dashboard.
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
            <Link href="/admin">
              <LayoutDashboard className="w-4 h-4" />
              Go to Dashboard
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}