// src/components/admin/DataTable.tsx
'use client'

import { useState, useMemo } from 'react'
import {
  Search,
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export interface ColumnDef<T> {
  key:       string
  header:    string
  render?:   (row: T) => React.ReactNode
  sortable?: boolean
  className?: string
  headerClassName?: string
}

interface BulkAction {
  label:  string
  onClick: (selectedIds: string[]) => void
  variant?: 'default' | 'danger'
}

interface DataTableProps<T> {
  columns:      ColumnDef<T>[]
  data:         T[]
  idKey?:       keyof T
  pageSize?:    number
  searchable?:  boolean
  searchPlaceholder?: string
  bulkActions?: BulkAction[]
  emptyMessage?: string
  onRowClick?:  (row: T) => void
}

export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  idKey = 'id' as keyof T,
  pageSize = 20,
  searchable = true,
  searchPlaceholder = 'Search...',
  bulkActions,
  emptyMessage = 'No data found',
  onRowClick,
}: DataTableProps<T>) {
  const [search, setSearch]         = useState('')
  const [page, setPage]             = useState(1)
  const [sortKey, setSortKey]       = useState<string | null>(null)
  const [sortDir, setSortDir]       = useState<'asc' | 'desc'>('asc')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  // Filter
  const filtered = useMemo(() => {
    if (!search.trim()) return data
    const q = search.toLowerCase()
    return data.filter((row) =>
      Object.values(row).some((val) =>
        String(val ?? '').toLowerCase().includes(q)
      )
    )
  }, [data, search])

  // Sort
  const sorted = useMemo(() => {
    if (!sortKey) return filtered
    return [...filtered].sort((a, b) => {
      const av = String(a[sortKey] ?? '')
      const bv = String(b[sortKey] ?? '')
      const cmp = av.localeCompare(bv, undefined, { numeric: true })
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [filtered, sortKey, sortDir])

  // Paginate
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const paginated  = sorted.slice((page - 1) * pageSize, page * pageSize)

  function handleSort(key: string) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
    setPage(1)
  }

  function handleSearch(q: string) {
    setSearch(q)
    setPage(1)
    setSelectedIds(new Set())
  }

  function toggleSelectAll() {
    const pageIds = paginated.map((row) => String(row[idKey]))
    const allSelected = pageIds.every((id) => selectedIds.has(id))
    if (allSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        pageIds.forEach((id) => next.delete(id))
        return next
      })
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        pageIds.forEach((id) => next.add(id))
        return next
      })
    }
  }

  function toggleRow(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const pageIds = paginated.map((row) => String(row[idKey]))
  const allPageSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.has(id))
  const somePageSelected = pageIds.some((id) => selectedIds.has(id))

  return (
    <div className="bg-white border border-surface-border rounded overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 px-3 py-2.5 border-b border-surface-border">
        <div className="flex items-center gap-2">
          {/* Bulk actions */}
          {bulkActions && selectedIds.size > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-gray-500 font-semibold">
                {selectedIds.size} selected
              </span>
              {bulkActions.map((action) => (
                <button
                  key={action.label}
                  onClick={() => {
                    action.onClick(Array.from(selectedIds))
                    setSelectedIds(new Set())
                  }}
                  className={`text-xs font-semibold px-2.5 py-1.5 rounded-sm transition-colors ${
                    action.variant === 'danger'
                      ? 'bg-red-500 hover:bg-red-600 text-white'
                      : 'bg-brand hover:bg-brand-dark text-white'
                  }`}
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Search */}
        {searchable && (
          <div className="relative ml-auto">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder={searchPlaceholder}
              className="pl-8 pr-3 py-1.5 text-xs border border-surface-border rounded-sm focus:outline-none focus:border-brand w-48"
            />
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-surface-page hover:bg-surface-page">
              {bulkActions && (
                <TableHead className="w-9 px-3">
                  <input
                    type="checkbox"
                    checked={allPageSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = !allPageSelected && somePageSelected
                    }}
                    onChange={toggleSelectAll}
                    className="accent-brand w-3.5 h-3.5"
                  />
                </TableHead>
              )}
              {columns.map((col) => (
                <TableHead
                  key={col.key}
                  className={`text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2.5 whitespace-nowrap ${
                    col.sortable ? 'cursor-pointer select-none hover:text-brand' : ''
                  } ${col.headerClassName ?? ''}`}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <div className="flex items-center gap-1">
                    {col.header}
                    {col.sortable && (
                      <span className="text-gray-300">
                        {sortKey === col.key ? (
                          sortDir === 'asc' ? (
                            <ChevronUp className="w-3 h-3 text-brand" />
                          ) : (
                            <ChevronDown className="w-3 h-3 text-brand" />
                          )
                        ) : (
                          <ChevronsUpDown className="w-3 h-3" />
                        )}
                      </span>
                    )}
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length + (bulkActions ? 1 : 0)}
                  className="text-center py-10 text-xs text-gray-400"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((row, rowIdx) => {
                const id = String(row[idKey])
                const isSelected = selectedIds.has(id)
                return (
                  <TableRow
                    key={id || rowIdx}
                    className={`border-b border-surface-border text-sm ${
                      isSelected ? 'bg-brand-muted' : 'hover:bg-surface-hover'
                    } ${onRowClick ? 'cursor-pointer' : ''}`}
                    onClick={() => onRowClick?.(row)}
                  >
                    {bulkActions && (
                      <TableCell
                        className="px-3 py-2.5 w-9"
                        onClick={(e) => { e.stopPropagation(); toggleRow(id) }}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleRow(id)}
                          className="accent-brand w-3.5 h-3.5"
                        />
                      </TableCell>
                    )}
                    {columns.map((col) => (
                      <TableCell
                        key={col.key}
                        className={`px-3 py-2.5 ${col.className ?? ''}`}
                      >
                        {col.render
                          ? col.render(row)
                          : String(row[col.key] ?? '—')}
                      </TableCell>
                    ))}
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-3 py-2.5 border-t border-surface-border bg-surface-page">
          <p className="text-xs text-gray-500">
            Showing {(page - 1) * pageSize + 1}–
            {Math.min(page * pageSize, sorted.length)} of{' '}
            {sorted.length.toLocaleString()} results
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="w-7 h-7 flex items-center justify-center border border-surface-border rounded-sm text-gray-500 hover:border-brand hover:text-brand transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              let p: number
              if (totalPages <= 5) {
                p = i + 1
              } else if (page <= 3) {
                p = i + 1
              } else if (page >= totalPages - 2) {
                p = totalPages - 4 + i
              } else {
                p = page - 2 + i
              }
              return (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-7 h-7 text-xs rounded-sm border transition-colors ${
                    page === p
                      ? 'bg-brand border-brand text-white font-semibold'
                      : 'border-surface-border text-gray-600 hover:border-brand hover:text-brand'
                  }`}
                >
                  {p}
                </button>
              )
            })}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="w-7 h-7 flex items-center justify-center border border-surface-border rounded-sm text-gray-500 hover:border-brand hover:text-brand transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}