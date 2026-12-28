// src/app/(dashboard)/admin/reports/sales/loading.tsx
import { Skeleton } from '@/components/ui/skeleton'

export default function SalesReportLoading() {
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <Skeleton className="h-7 w-32 mb-2" />
          <Skeleton className="h-4 w-56" />
        </div>
        <div className="flex gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-16 rounded-full" />
          ))}
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white border border-surface-border rounded p-4">
            <div className="flex items-start justify-between">
              <div className="space-y-2 flex-1">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-7 w-32" />
                <Skeleton className="h-3 w-20" />
              </div>
              <Skeleton className="h-8 w-8 rounded" />
            </div>
          </div>
        ))}
      </div>

      {/* Chart skeleton */}
      <div className="bg-white border border-surface-border rounded p-4 mb-6">
        <Skeleton className="h-5 w-32 mb-4" />
        <Skeleton className="h-[240px] w-full rounded" />
      </div>

      {/* Table skeleton */}
      <div className="bg-white border border-surface-border rounded overflow-hidden">
        <div className="px-4 py-3 border-b">
          <Skeleton className="h-5 w-28" />
        </div>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="px-4 py-3 border-b grid grid-cols-4 gap-4 items-center">
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-3 w-8" />
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-2 w-full rounded-full" />
          </div>
        ))}
      </div>
    </div>
  )
}