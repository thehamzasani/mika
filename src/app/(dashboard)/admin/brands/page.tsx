// src/app/(dashboard)/admin/brands/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { Plus, Edit, Trash2, Tag, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { slugify } from '@/lib/utils'
import { UploadButton } from '@uploadthing/react'
import type { OurFileRouter } from '@/app/api/uploadthing/core'

interface Brand {
  id: string
  name: string
  slug: string
  logo: string | null
  _count: { products: number }
}

interface BrandFormData {
  id?: string
  name: string
  slug: string
  logo: string | null
}

const emptyForm: BrandFormData = {
  name: '',
  slug: '',
  logo: null,
}

export default function AdminBrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [formData, setFormData] = useState<BrandFormData>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const fetchBrands = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/brands')
      const json = await res.json()
      if (json.success) setBrands(json.data as Brand[])
    } catch {
      toast.error('Failed to load brands')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchBrands() }, [fetchBrands])

  function openCreate() {
    setFormData(emptyForm)
    setDialogOpen(true)
  }

  function openEdit(brand: Brand) {
    setFormData({ id: brand.id, name: brand.name, slug: brand.slug, logo: brand.logo })
    setDialogOpen(true)
  }

  function closeDialog() {
    setDialogOpen(false)
    setFormData(emptyForm)
  }

  function handleNameChange(name: string) {
    setFormData(prev => ({
      ...prev,
      name,
      slug: !prev.id ? slugify(name) : prev.slug,
    }))
  }

  async function handleSave() {
    if (!formData.name.trim()) {
      toast.error('Brand name is required')
      return
    }
    setSaving(true)
    try {
      const url = formData.id ? `/api/admin/brands/${formData.id}` : '/api/admin/brands'
      const method = formData.id ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          slug: formData.slug || slugify(formData.name),
          logo: formData.logo,
        }),
      })
      const json = await res.json()
      if (!json.success) {
        toast.error(json.error ?? 'Failed to save')
        return
      }
      toast.success(formData.id ? 'Brand updated' : 'Brand created')
      closeDialog()
      fetchBrands()
    } catch {
      toast.error('Failed to save brand')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    setDeleteLoading(true)
    try {
      const res = await fetch(`/api/admin/brands/${id}`, { method: 'DELETE' })
      const json = await res.json()
      if (!json.success) {
        toast.error(json.error ?? 'Failed to delete')
        return
      }
      toast.success('Brand deleted')
      setDeleteId(null)
      fetchBrands()
    } catch {
      toast.error('Failed to delete brand')
    } finally {
      setDeleteLoading(false)
    }
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Brands</h1>
          <p className="text-sm text-gray-500 mt-0.5">{brands.length} brands</p>
        </div>
        <Button
          onClick={openCreate}
          className="bg-brand hover:bg-brand-dark text-white text-sm gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Brand
        </Button>
      </div>

      {/* Table */}
      <div className="bg-white border border-surface-border rounded overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-surface-page">
                <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wide">Brand</TableHead>
                <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wide">Slug</TableHead>
                <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wide">Products</TableHead>
                <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wide text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Skeleton className="w-12 h-8 rounded" />
                        <Skeleton className="h-4 w-24" />
                      </div>
                    </TableCell>
                    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                    <TableCell><Skeleton className="h-7 w-20 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : brands.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-12">
                    <Tag className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                    <p className="text-sm text-gray-500">No brands yet</p>
                    <Button variant="outline" size="sm" className="mt-3 text-xs" onClick={openCreate}>
                      Add first brand
                    </Button>
                  </TableCell>
                </TableRow>
              ) : (
                brands.map(brand => (
                  <TableRow key={brand.id} className="hover:bg-surface-hover border-b border-surface-border">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-8 border border-surface-border rounded bg-surface-hover flex items-center justify-center overflow-hidden flex-shrink-0">
                          {brand.logo ? (
                            <Image
                              src={brand.logo}
                              alt={brand.name}
                              width={48}
                              height={32}
                              className="object-contain"
                            />
                          ) : (
                            <Tag className="w-4 h-4 text-gray-300" />
                          )}
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{brand.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs font-mono text-gray-500">{brand.slug}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-gray-600">
                        {brand._count.products} product{brand._count.products !== 1 ? 's' : ''}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 justify-end">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEdit(brand)}
                          className="h-7 px-2 text-xs text-brand hover:bg-brand-muted"
                        >
                          <Edit className="w-3.5 h-3.5 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteId(brand.id)}
                          className="h-7 px-2 text-xs text-red-400 hover:text-red-600 hover:bg-red-50"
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
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={open => !open && closeDialog()}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">
              {formData.id ? 'Edit Brand' : 'Add Brand'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <Label className="text-xs font-semibold text-gray-700 mb-1 block">
                Brand Name <span className="text-red-500">*</span>
              </Label>
              <Input
                value={formData.name}
                onChange={e => handleNameChange(e.target.value)}
                placeholder="e.g. Dell"
                className="border-surface-border text-sm"
              />
            </div>

            <div>
              <Label className="text-xs font-semibold text-gray-700 mb-1 block">URL Slug</Label>
              <div className="flex gap-2">
                <Input
                  value={formData.slug}
                  onChange={e => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                  placeholder="dell"
                  className="border-surface-border text-sm font-mono"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setFormData(prev => ({ ...prev, slug: slugify(prev.name) }))}
                  className="text-xs whitespace-nowrap border-surface-border"
                >
                  Auto
                </Button>
              </div>
            </div>

            <div>
              <Label className="text-xs font-semibold text-gray-700 mb-1 block">Logo</Label>
              {formData.logo ? (
                <div className="flex items-center gap-3">
                  <div className="w-24 h-12 border border-surface-border rounded bg-surface-hover flex items-center justify-center overflow-hidden">
                    <Image
                      src={formData.logo}
                      alt="Brand logo"
                      width={96}
                      height={48}
                      className="object-contain"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setFormData(prev => ({ ...prev, logo: null }))}
                    className="text-xs text-red-500 border-red-200 hover:bg-red-50"
                  >
                    Remove
                  </Button>
                </div>
              ) : (
                <UploadButton<OurFileRouter, 'brandLogo'>
                  endpoint="brandLogo"
                  onClientUploadComplete={res => {
                    if (res[0]) setFormData(prev => ({ ...prev, logo: res[0].url }))
                    toast.success('Logo uploaded')
                  }}
                  onUploadError={err => {toast.error(`Upload failed: ${err.message}`)}}
                  appearance={{
                    button: 'bg-brand hover:bg-brand-dark text-white text-xs px-3 py-1.5 rounded-sm',
                  }}
                />
              )}
              <p className="text-[11px] text-gray-400 mt-1">PNG recommended · Max 1MB · Transparent background</p>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={closeDialog}
              disabled={saving}
              className="text-sm border-surface-border"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || !formData.name.trim()}
              className="bg-brand hover:bg-brand-dark text-white text-sm"
            >
              {saving ? (
                <><Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />Saving...</>
              ) : (
                formData.id ? 'Update' : 'Create'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm Dialog */}
      <Dialog open={!!deleteId} onOpenChange={open => !open && setDeleteId(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-red-600">Delete Brand?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600 py-2">
            This will permanently delete the brand. Products using this brand will have their brand set to none.
          </p>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteId(null)}
              disabled={deleteLoading}
              className="text-sm"
            >
              Cancel
            </Button>
            <Button
              onClick={() => deleteId && handleDelete(deleteId)}
              disabled={deleteLoading}
              className="bg-red-500 hover:bg-red-600 text-white text-sm"
            >
              {deleteLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}