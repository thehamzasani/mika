// // src/app/(shop)/products/loading.tsx

// export default function ProductsLoading() {
//   return (
//     <main className="bg-surface-page min-h-screen pb-16 md:pb-0">
//       <div className="max-w-screen-xl mx-auto px-3 md:px-6 lg:px-8 py-4">

//         {/* Heading skeleton */}
//         <div className="mb-4 space-y-1.5">
//           <div className="h-5 w-40 bg-gray-200 rounded animate-pulse" />
//           <div className="h-3 w-24 bg-gray-100 rounded animate-pulse" />
//         </div>

//         {/* Mobile filter bar skeleton */}
//         <div className="flex items-center gap-2 mb-3 md:hidden">
//           <div className="h-8 w-20 bg-gray-200 rounded animate-pulse" />
//           <div className="flex gap-1.5">
//             {[1, 2, 3, 4].map((i) => (
//               <div key={i} className="h-7 w-16 bg-gray-100 rounded animate-pulse" />
//             ))}
//           </div>
//         </div>

//         <div className="flex gap-4">
//           {/* Sidebar skeleton — desktop only */}
//           <div className="w-[160px] lg:w-[200px] flex-shrink-0 hidden md:block">
//             <div className="bg-white border border-surface-border rounded p-3 space-y-4">
//               {/* Category section */}
//               <div className="space-y-2">
//                 <div className="h-3 w-20 bg-gray-200 rounded animate-pulse" />
//                 {[1, 2, 3, 4].map((i) => (
//                   <div key={i} className="h-3 bg-gray-100 rounded animate-pulse" style={{ width: `${60 + i * 8}%` }} />
//                 ))}
//               </div>
//               {/* Brand section */}
//               <div className="space-y-2">
//                 <div className="h-3 w-16 bg-gray-200 rounded animate-pulse" />
//                 {[1, 2, 3].map((i) => (
//                   <div key={i} className="flex items-center gap-2">
//                     <div className="w-3.5 h-3.5 bg-gray-100 rounded animate-pulse" />
//                     <div className="h-3 bg-gray-100 rounded animate-pulse" style={{ width: `${50 + i * 10}%` }} />
//                   </div>
//                 ))}
//               </div>
//               {/* Price section */}
//               <div className="space-y-2">
//                 <div className="h-3 w-16 bg-gray-200 rounded animate-pulse" />
//                 <div className="flex gap-2">
//                   <div className="h-7 flex-1 bg-gray-100 rounded animate-pulse" />
//                   <div className="h-7 flex-1 bg-gray-100 rounded animate-pulse" />
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Product area */}
//           <div className="flex-1 min-w-0">
//             {/* Sort bar skeleton — desktop */}
//             <div className="hidden md:flex items-center justify-between bg-white border border-surface-border rounded px-3 py-2 mb-3">
//               <div className="h-3 w-24 bg-gray-100 rounded animate-pulse" />
//               <div className="flex gap-0">
//                 {[1, 2, 3, 4, 5].map((i) => (
//                   <div key={i} className="h-7 w-16 bg-gray-100 rounded animate-pulse ml-px" />
//                 ))}
//               </div>
//             </div>

//             {/* Product card skeletons */}
//             <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
//               {Array.from({ length: 6 }).map((_, i) => (
//                 <ProductCardSkeleton key={i} />
//               ))}
//             </div>
//           </div>
//         </div>
//       </div>
//     </main>
//   )
// }

// function ProductCardSkeleton() {
//   return (
//     <div className="bg-white border border-surface-border rounded overflow-hidden">
//       {/* Image */}
//       <div className="h-24 md:h-[110px] bg-gray-100 animate-pulse" />
//       {/* Body */}
//       <div className="p-2 md:p-2.5 space-y-1.5">
//         <div className="h-2.5 w-12 bg-gray-100 rounded animate-pulse" />
//         <div className="space-y-1">
//           <div className="h-3 bg-gray-200 rounded animate-pulse" />
//           <div className="h-3 w-3/4 bg-gray-100 rounded animate-pulse" />
//         </div>
//         <div className="h-2.5 w-20 bg-gray-100 rounded animate-pulse" />
//         <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
//         <div className="h-7 bg-gray-100 rounded animate-pulse mt-1" />
//       </div>
//     </div>
//   )
// }


// src/app/(shop)/products/loading.tsx
import { Skeleton } from '@/components/ui/skeleton'

export default function ProductsLoading() {
  return (
    <main className="bg-surface-page min-h-screen pb-16 md:pb-0">
      <div className="max-w-screen-xl mx-auto px-4 md:px-6 py-4">
        {/* Sort bar skeleton */}
        <div className="bg-white border border-surface-border rounded px-3 py-2 flex items-center justify-between mb-4">
          <Skeleton className="h-4 w-24" />
          <div className="flex gap-2">
            <Skeleton className="h-7 w-16" />
            <Skeleton className="h-7 w-16" />
            <Skeleton className="h-7 w-16" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4">
          {/* Sidebar skeleton — desktop only */}
          <div className="hidden md:block bg-white border border-surface-border rounded p-3 h-fit">
            <Skeleton className="h-3 w-20 mb-3" />
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-2 py-1">
                <Skeleton className="h-3 w-3 rounded-sm" />
                <Skeleton className="h-3 w-24" />
              </div>
            ))}
            <Skeleton className="h-px w-full my-3" />
            <Skeleton className="h-3 w-16 mb-3" />
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-2 py-1">
                <Skeleton className="h-3 w-3 rounded-sm" />
                <Skeleton className="h-3 w-20" />
              </div>
            ))}
            <Skeleton className="h-px w-full my-3" />
            <Skeleton className="h-3 w-20 mb-3" />
            <div className="flex gap-2">
              <Skeleton className="h-7 w-full" />
              <Skeleton className="h-7 w-full" />
            </div>
          </div>

          {/* Product grid skeleton */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="bg-white border border-surface-border rounded overflow-hidden">
                <Skeleton className="h-[110px] w-full" />
                <div className="p-2.5 space-y-2">
                  <Skeleton className="h-2 w-12" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-4/5" />
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-7 w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}