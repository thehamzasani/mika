// // src/app/(shop)/orders/loading.tsx
// export default function OrdersLoading() {
//   return (
//     <main className="bg-surface-page min-h-screen pb-16 md:pb-0">
//       <div className="max-w-screen-xl mx-auto px-3 md:px-6 lg:px-8 py-4">
//         <div className="h-5 w-28 bg-gray-200 rounded animate-pulse mb-4" />
//         <div className="space-y-2">
//           {Array.from({ length: 5 }).map((_, i) => (
//             <div
//               key={i}
//               className="bg-white border border-surface-border rounded p-3"
//             >
//               <div className="flex items-start justify-between">
//                 <div className="space-y-2 flex-1">
//                   <div className="flex gap-2">
//                     <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
//                     <div className="h-4 w-20 bg-gray-100 rounded animate-pulse" />
//                   </div>
//                   <div className="flex gap-1.5">
//                     <div className="h-4 w-16 bg-gray-100 rounded animate-pulse" />
//                     <div className="h-4 w-16 bg-gray-100 rounded animate-pulse" />
//                   </div>
//                 </div>
//                 <div className="h-5 w-20 bg-gray-200 rounded animate-pulse" />
//               </div>
//             </div>
//           ))}
//         </div>
//       </div>
//     </main>
//   )
// }


// src/app/(shop)/orders/loading.tsx
import { Skeleton } from '@/components/ui/skeleton'

export default function OrdersLoading() {
  return (
    <main className="bg-surface-page min-h-screen pb-16 md:pb-0">
      <div className="max-w-screen-xl mx-auto px-4 md:px-6 py-6">
        <Skeleton className="h-7 w-32 mb-6" />
        <div className="bg-white border border-surface-border rounded overflow-hidden">
          {/* Table header */}
          <div className="bg-surface-page px-4 py-3 border-b border-surface-border grid grid-cols-5 gap-4">
            {['Order', 'Date', 'Status', 'Total', ''].map((_, i) => (
              <Skeleton key={i} className="h-3 w-16" />
            ))}
          </div>
          {/* Table rows */}
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="px-4 py-3 border-b border-surface-border grid grid-cols-5 gap-4 items-center">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-7 w-16 rounded ml-auto" />
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}