// src/app/(dashboard)/admin/products/loading.tsx
import { Skeleton } from '@/components/ui/skeleton'

export default function AdminProductsLoading() {
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <Skeleton className="h-7 w-32" />
        <Skeleton className="h-9 w-28 rounded" />
      </div>

      {/* Search/filter bar */}
      <div className="flex gap-3 mb-4">
        <Skeleton className="h-9 flex-1 max-w-xs rounded" />
        <Skeleton className="h-9 w-28 rounded" />
        <Skeleton className="h-9 w-28 rounded" />
      </div>

      <div className="bg-white border border-surface-border rounded overflow-hidden">
        {/* Header */}
        <div className="bg-surface-page px-4 py-3 border-b grid grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-3 w-full" />
          ))}
        </div>
        {/* Rows */}
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="px-4 py-3 border-b border-surface-border grid grid-cols-6 gap-4 items-center">
            <div className="flex items-center gap-2">
              <Skeleton className="h-10 w-10 rounded flex-shrink-0" />
              <Skeleton className="h-3 w-28" />
            </div>
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-5 w-14 rounded-full" />
            <div className="flex gap-2 justify-end">
              <Skeleton className="h-7 w-12 rounded" />
              <Skeleton className="h-7 w-16 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}