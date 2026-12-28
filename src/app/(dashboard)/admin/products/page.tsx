// src/app/(dashboard)/admin/products/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Plus, Search, Edit, ToggleLeft, ToggleRight, Package, Trash2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { getProductImage } from '@/lib/utils'

interface Product {
  id: string
  name: string
  slug: string
  price: number
  comparePrice: number | null
  sku: string
  stock: number
  sold: number
  images: string[]
  isFeatured: boolean
  isActive: boolean
  createdAt: string
  category: { id: string; name: string; slug: string }
  brand: { id: string; name: string; slug: string } | null
  _count: { variants: number; reviews: number }
}

interface ProductsResponse {
  products: Product[]
  meta: { total: number; page: number; limit: number; totalPages: number }
}

function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) return <span className="text-[11px] font-semibold text-red-500">Out of Stock</span>
  if (stock < 5)  return <span className="text-[11px] font-semibold text-red-500">{stock} left</span>
  if (stock < 10) return <span className="text-[11px] font-semibold text-amber-600">{stock} left</span>
  return              <span className="text-[11px] font-semibold text-green-600">{stock} in stock</span>
}

export default function AdminProductsPage() {
  const [data, setData]           = useState<ProductsResponse | null>(null)
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState('')
  const [status, setStatus]       = useState('all')
  const [page, setPage]           = useState(1)
  const [selected, setSelected]   = useState<Set<string>>(new Set())
  const [bulkLoading, setBulkLoading] = useState(false)

  // Delete confirm dialog
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  // Bulk action confirm dialog
  const [bulkAction, setBulkAction] = useState<'activate' | 'deactivate' | null>(null)

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '20',
        status,
        ...(search ? { q: search } : {}),
      })
      const res  = await fetch(`/api/admin/products?${params}`)
      const json = await res.json()
      if (json.success) setData(json.data as ProductsResponse)
    } catch {
      toast.error('Failed to load products')
    } finally {
      setLoading(false)
    }
  }, [page, status, search])

  useEffect(() => {
    const t = setTimeout(fetchProducts, search ? 300 : 0)
    return () => clearTimeout(t)
  }, [fetchProducts])

  async function toggleActive(id: string, currentState: boolean) {
    try {
      const res  = await fetch(`/api/admin/products/${id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ isActive: !currentState }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success(currentState ? 'Product deactivated' : 'Product activated')
        fetchProducts()
      } else {
        toast.error(json.error ?? 'Failed to update')
      }
    } catch {
      toast.error('Failed to update product')
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleteLoading(true)
    try {
      const res  = await fetch(`/api/admin/products/${deleteTarget.id}`, { method: 'DELETE' })
      const json = await res.json()
      if (json.success) {
        toast.success(`"${deleteTarget.name}" deactivated`)
        setDeleteTarget(null)
        fetchProducts()
      } else {
        toast.error(json.error ?? 'Failed to deactivate')
      }
    } catch {
      toast.error('Failed to deactivate product')
    } finally {
      setDeleteLoading(false)
    }
  }

  async function confirmBulkAction() {
    if (!bulkAction || selected.size === 0) return
    setBulkLoading(true)
    try {
      const ids = Array.from(selected)
      await Promise.all(
        ids.map(id =>
          fetch(`/api/admin/products/${id}`, {
            method:  'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify({ isActive: bulkAction === 'activate' }),
          })
        )
      )
      toast.success(`${ids.length} product(s) ${bulkAction}d`)
      setSelected(new Set())
      setBulkAction(null)
      fetchProducts()
    } catch {
      toast.error('Bulk action failed')
    } finally {
      setBulkLoading(false)
    }
  }

  function toggleSelect(id: string) {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleSelectAll() {
    if (!data) return
    if (selected.size === data.products.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(data.products.map(p => p.id)))
    }
  }

  const allSelected = data
    ? selected.size === data.products.length && data.products.length > 0
    : false

  return (
    <div className="p-4 md:p-6 pt-16 lg:pt-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Products</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {data ? `${data.meta.total.toLocaleString()} total products` : 'Loading...'}
          </p>
        </div>
        <Link href="/admin/products/new">
          <Button className="bg-brand hover:bg-brand-dark text-white text-sm gap-2">
            <Plus className="w-4 h-4" />
            Add Product
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white border border-surface-border rounded p-3 mb-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search by name, SKU..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            className="pl-9 h-9 text-sm border-surface-border"
          />
        </div>

        <Select value={status} onValueChange={v => { setStatus(v); setPage(1) }}>
          <SelectTrigger className="w-36 h-9 text-sm border-surface-border">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>

        {selected.size > 0 && (
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-xs text-gray-500">{selected.size} selected</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setBulkAction('activate')}
              className="h-8 text-xs border-green-300 text-green-700 hover:bg-green-50"
            >
              Activate
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setBulkAction('deactivate')}
              className="h-8 text-xs border-amber-300 text-amber-700 hover:bg-amber-50"
            >
              Deactivate
            </Button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white border border-surface-border rounded overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-surface-page">
                <TableHead className="w-10 px-3">
                  <Checkbox checked={allSelected} onCheckedChange={toggleSelectAll} />
                </TableHead>
                <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wide">Product</TableHead>
                <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wide">Category</TableHead>
                <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wide">Price</TableHead>
                <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wide">Stock</TableHead>
                <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wide">Status</TableHead>
                <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wide text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-4" /></TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Skeleton className="w-10 h-10 rounded" />
                        <div>
                          <Skeleton className="h-4 w-40 mb-1" />
                          <Skeleton className="h-3 w-24" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-24 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : data?.products.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12">
                    <Package className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                    <p className="text-sm text-gray-500">No products found</p>
                    <Link href="/admin/products/new">
                      <Button variant="outline" size="sm" className="mt-3 text-xs">
                        Add your first product
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ) : (
                data?.products.map(product => (
                  <TableRow
                    key={product.id}
                    className="hover:bg-surface-hover border-b border-surface-border"
                  >
                    <TableCell className="px-3">
                      <Checkbox
                        checked={selected.has(product.id)}
                        onCheckedChange={() => toggleSelect(product.id)}
                      />
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 border border-surface-border rounded bg-surface-hover flex items-center justify-center flex-shrink-0 overflow-hidden">
                          <Image
                            src={getProductImage(product.images)}
                            alt={product.name}
                            width={40}
                            height={40}
                            className="object-contain"
                          />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900 line-clamp-1 max-w-[220px]">
                            {product.name}
                          </p>
                          <p className="text-[11px] text-gray-400">
                            SKU: {product.sku}
                            {product._count.variants > 0 && ` · ${product._count.variants} variants`}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant="secondary"
                        className="text-[11px] bg-brand-muted text-brand border-0"
                      >
                        {product.category.name}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <p className="text-sm font-semibold text-gray-900">
                        Rs. {Number(product.price).toLocaleString('en-PK')}
                      </p>
                      {product.comparePrice && (
                        <p className="text-[11px] text-gray-400 line-through">
                          Rs. {Number(product.comparePrice).toLocaleString('en-PK')}
                        </p>
                      )}
                    </TableCell>

                    <TableCell>
                      <StockBadge stock={product.stock} />
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <Badge
                          variant="outline"
                          className={
                            product.isActive
                              ? 'bg-green-50 text-green-700 border-green-200 text-[11px] w-fit'
                              : 'bg-gray-50 text-gray-500 border-gray-200 text-[11px] w-fit'
                          }
                        >
                          {product.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        {product.isFeatured && (
                          <Badge
                            variant="outline"
                            className="bg-accent/10 text-accent border-accent/20 text-[11px] w-fit"
                          >
                            Featured
                          </Badge>
                        )}
                      </div>
                    </TableCell>

                    {/* ── Actions ── */}
                    <TableCell>
                      <div className="flex items-center gap-1 justify-end">
                        {/* Edit */}
                        <Link href={`/admin/products/${product.id}/edit`}>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 px-2 text-xs text-brand hover:bg-brand-muted"
                          >
                            <Edit className="w-3.5 h-3.5 mr-1" />
                            Edit
                          </Button>
                        </Link>

                        {/* Toggle active */}
                        <Button
                          variant="ghost"
                          size="sm"
                          title={product.isActive ? 'Deactivate' : 'Activate'}
                          onClick={() => toggleActive(product.id, product.isActive)}
                          className="h-8 w-8 p-0 text-gray-400 hover:text-amber-600 hover:bg-amber-50"
                        >
                          {product.isActive
                            ? <ToggleRight className="w-4 h-4 text-green-600" />
                            : <ToggleLeft  className="w-4 h-4 text-gray-400" />
                          }
                        </Button>

                        {/* Delete (soft — deactivates) */}
                        <Button
                          variant="ghost"
                          size="sm"
                          title="Deactivate / Remove"
                          onClick={() => setDeleteTarget({ id: product.id, name: product.name })}
                          className="h-8 w-8 p-0 text-red-400 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {data && data.meta.totalPages > 1 && (
          <div className="px-4 py-3 border-t border-surface-border flex items-center justify-between bg-surface-page">
            <p className="text-xs text-gray-500">
              Showing {(page - 1) * 20 + 1}–{Math.min(page * 20, data.meta.total)} of {data.meta.total.toLocaleString()}
            </p>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="h-7 px-2 text-xs"
              >
                Prev
              </Button>
              {Array.from({ length: Math.min(5, data.meta.totalPages) }).map((_, i) => {
                const pageNum = i + 1
                return (
                  <Button
                    key={pageNum}
                    variant={page === pageNum ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPage(pageNum)}
                    className={`h-7 w-7 p-0 text-xs ${page === pageNum ? 'bg-brand text-white border-brand' : ''}`}
                  >
                    {pageNum}
                  </Button>
                )
              })}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.min(data.meta.totalPages, p + 1))}
                disabled={page === data.meta.totalPages}
                className="h-7 px-2 text-xs"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* ── Delete Confirm Dialog ── */}
      <Dialog open={!!deleteTarget} onOpenChange={open => !open && setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-red-600">Deactivate Product?</DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <p className="text-sm text-gray-600">
              This will deactivate{' '}
              <strong className="text-gray-900">&ldquo;{deleteTarget?.name}&rdquo;</strong>{' '}
              and hide it from the store. You can reactivate it at any time.
            </p>
            <p className="text-xs text-gray-400 mt-2">
              Products are never permanently deleted — they are deactivated to preserve order history.
            </p>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleteLoading}
              className="text-sm border-surface-border"
            >
              Cancel
            </Button>
            <Button
              onClick={confirmDelete}
              disabled={deleteLoading}
              className="bg-red-500 hover:bg-red-600 text-white text-sm"
            >
              {deleteLoading
                ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                : 'Deactivate'
              }
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Bulk Action Confirm Dialog ── */}
      <Dialog open={!!bulkAction} onOpenChange={open => !open && setBulkAction(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">
              {bulkAction === 'activate' ? 'Activate' : 'Deactivate'} {selected.size} Product{selected.size !== 1 ? 's' : ''}?
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600 py-2">
            {bulkAction === 'activate'
              ? 'Selected products will become visible in the store.'
              : 'Selected products will be hidden from the store.'}
          </p>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setBulkAction(null)}
              disabled={bulkLoading}
              className="text-sm border-surface-border"
            >
              Cancel
            </Button>
            <Button
              onClick={confirmBulkAction}
              disabled={bulkLoading}
              className={
                bulkAction === 'activate'
                  ? 'bg-green-600 hover:bg-green-700 text-white text-sm'
                  : 'bg-amber-500 hover:bg-amber-600 text-white text-sm'
              }
            >
              {bulkLoading
                ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                : `${bulkAction === 'activate' ? 'Activate' : 'Deactivate'} All`
              }
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}