// src/app/(dashboard)/admin/loading.tsx
export default function AdminLoading() {
  return (
    <div className="p-6 space-y-4">
      {/* Stats cards skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white border border-surface-border rounded p-4">
            <div className="h-3 w-20 bg-gray-200 rounded animate-pulse mb-3" />
            <div className="h-7 w-28 bg-gray-200 rounded animate-pulse mb-2" />
            <div className="h-3 w-16 bg-gray-100 rounded animate-pulse" />
          </div>
        ))}
      </div>
      {/* Chart skeleton */}
      <div className="bg-white border border-surface-border rounded p-4">
        <div className="h-4 w-32 bg-gray-200 rounded animate-pulse mb-4" />
        <div className="h-56 bg-gray-100 rounded animate-pulse" />
      </div>
      {/* Table skeleton */}
      <div className="bg-white border border-surface-border rounded p-4">
        <div className="h-4 w-28 bg-gray-200 rounded animate-pulse mb-4" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex gap-3 py-2.5 border-b border-surface-border last:border-0">
            <div className="h-3 w-24 bg-gray-200 rounded animate-pulse" />
            <div className="h-3 flex-1 bg-gray-100 rounded animate-pulse" />
            <div className="h-3 w-16 bg-gray-100 rounded animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  )
}