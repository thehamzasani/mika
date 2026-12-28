// // src/app/(shop)/products/[slug]/loading.tsx

// export default function ProductDetailLoading() {
//   return (
//     <main className="bg-surface-page min-h-screen pb-16 md:pb-0">
//       <div className="max-w-screen-xl mx-auto px-3 md:px-6 lg:px-8 py-4">
//         {/* Breadcrumb skeleton */}
//         <div className="flex items-center gap-2 mb-4">
//           <div className="h-3 w-10 bg-gray-200 rounded animate-pulse" />
//           <div className="h-3 w-2 bg-gray-100 rounded animate-pulse" />
//           <div className="h-3 w-16 bg-gray-200 rounded animate-pulse" />
//           <div className="h-3 w-2 bg-gray-100 rounded animate-pulse" />
//           <div className="h-3 w-32 bg-gray-200 rounded animate-pulse" />
//         </div>

//         {/* Main product section */}
//         <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
//           {/* Image gallery skeleton */}
//           <div className="w-full lg:w-[58%] space-y-3">
//             <div className="aspect-square bg-gray-200 rounded animate-pulse" />
//             <div className="flex gap-2">
//               {[1, 2, 3, 4].map((i) => (
//                 <div
//                   key={i}
//                   className="w-14 h-14 md:w-16 md:h-16 bg-gray-100 rounded animate-pulse flex-shrink-0"
//                 />
//               ))}
//             </div>
//           </div>

//           {/* Product info skeleton */}
//           <div className="w-full lg:w-[42%] space-y-4">
//             {/* Brand */}
//             <div className="h-3 w-16 bg-gray-200 rounded animate-pulse" />

//             {/* Name */}
//             <div className="space-y-1.5">
//               <div className="h-5 bg-gray-200 rounded animate-pulse" />
//               <div className="h-5 w-3/4 bg-gray-100 rounded animate-pulse" />
//             </div>

//             {/* SKU + rating */}
//             <div className="flex items-center gap-3">
//               <div className="h-3 w-24 bg-gray-100 rounded animate-pulse" />
//               <div className="h-3 w-28 bg-gray-100 rounded animate-pulse" />
//             </div>

//             {/* Price */}
//             <div className="space-y-1">
//               <div className="h-7 w-32 bg-gray-200 rounded animate-pulse" />
//               <div className="h-3 w-24 bg-gray-100 rounded animate-pulse" />
//             </div>

//             {/* Variants */}
//             <div className="space-y-2">
//               <div className="h-3 w-20 bg-gray-200 rounded animate-pulse" />
//               <div className="flex gap-2">
//                 {[1, 2, 3].map((i) => (
//                   <div
//                     key={i}
//                     className="h-8 w-16 bg-gray-100 rounded-sm animate-pulse"
//                   />
//                 ))}
//               </div>
//             </div>

//             {/* Stock */}
//             <div className="h-3 w-20 bg-gray-100 rounded animate-pulse" />

//             {/* Add to cart row */}
//             <div className="flex items-center gap-3">
//               <div className="h-9 w-26 bg-gray-100 rounded animate-pulse" />
//               <div className="flex-1 h-10 bg-gray-200 rounded-sm animate-pulse" />
//             </div>

//             {/* Delivery box */}
//             <div className="border border-surface-border rounded p-3 space-y-2">
//               {[1, 2, 3].map((i) => (
//                 <div key={i} className="flex items-center gap-2">
//                   <div className="w-4 h-4 bg-gray-200 rounded animate-pulse flex-shrink-0" />
//                   <div className="h-3 bg-gray-100 rounded animate-pulse flex-1" />
//                 </div>
//               ))}
//             </div>

//             {/* Specs */}
//             <div className="space-y-1">
//               <div className="h-4 w-28 bg-gray-200 rounded animate-pulse mb-2" />
//               {[1, 2, 3, 4, 5].map((i) => (
//                 <div
//                   key={i}
//                   className="h-7 bg-gray-100 rounded animate-pulse"
//                 />
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* Reviews skeleton */}
//         <div className="mt-6 bg-white border border-surface-border rounded p-4 md:p-6">
//           <div className="h-4 w-40 bg-gray-200 rounded animate-pulse mb-4" />
//           <div className="flex flex-col sm:flex-row gap-4 pb-4 border-b mb-4">
//             <div className="flex flex-col items-center gap-2 sm:w-36">
//               <div className="h-10 w-16 bg-gray-200 rounded animate-pulse" />
//               <div className="h-4 w-24 bg-gray-100 rounded animate-pulse" />
//               <div className="h-3 w-16 bg-gray-100 rounded animate-pulse" />
//             </div>
//             <div className="flex-1 space-y-2">
//               {[5, 4, 3, 2, 1].map((i) => (
//                 <div key={i} className="flex items-center gap-2">
//                   <div className="h-2.5 w-10 bg-gray-100 rounded animate-pulse" />
//                   <div className="flex-1 h-2 bg-gray-100 rounded animate-pulse" />
//                   <div className="h-2.5 w-6 bg-gray-100 rounded animate-pulse" />
//                 </div>
//               ))}
//             </div>
//           </div>
//           <div className="space-y-4">
//             {[1, 2].map((i) => (
//               <div key={i} className="flex gap-3 pb-4 border-b border-gray-50">
//                 <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse flex-shrink-0" />
//                 <div className="flex-1 space-y-1.5">
//                   <div className="h-3 w-32 bg-gray-200 rounded animate-pulse" />
//                   <div className="h-3 w-20 bg-gray-100 rounded animate-pulse" />
//                   <div className="h-3 bg-gray-100 rounded animate-pulse" />
//                   <div className="h-3 w-4/5 bg-gray-100 rounded animate-pulse" />
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>
//     </main>
//   )
// }

// src/app/(shop)/products/[slug]/loading.tsx
import { Skeleton } from '@/components/ui/skeleton'

export default function ProductDetailLoading() {
  return (
    <main className="bg-surface-page min-h-screen pb-16 md:pb-0">
      <div className="max-w-screen-xl mx-auto px-4 md:px-6 py-6">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_380px] gap-8">
          {/* Image gallery skeleton */}
          <div>
            <Skeleton className="w-full aspect-square max-h-[400px] rounded" />
            <div className="flex gap-2 mt-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="w-16 h-16 rounded flex-shrink-0" />
              ))}
            </div>
          </div>

          {/* Product info skeleton */}
          <div className="space-y-4">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-7 w-full" />
            <Skeleton className="h-7 w-4/5" />
            <Skeleton className="h-4 w-32" />
            <div className="space-y-1">
              <Skeleton className="h-6 w-28" />
              <Skeleton className="h-3 w-24" />
            </div>
            <div className="flex gap-2 flex-wrap">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-8 w-16 rounded" />
              ))}
            </div>
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-28 rounded" />
              <Skeleton className="h-10 flex-1 rounded" />
            </div>
            <Skeleton className="h-10 w-full rounded" />
            <div className="border border-surface-border rounded p-3 space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Skeleton className="h-4 w-4 rounded" />
                  <Skeleton className="h-3 w-48" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Reviews skeleton */}
        <div className="mt-12 space-y-4">
          <Skeleton className="h-5 w-32" />
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white border border-surface-border rounded p-4 space-y-2">
              <div className="flex items-center gap-3">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="space-y-1">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-4/5" />
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}