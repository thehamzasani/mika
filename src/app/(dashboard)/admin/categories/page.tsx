// src/app/(dashboard)/admin/categories/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { Plus, Edit, Trash2, ChevronRight, FolderOpen, Folder, Loader2 } from 'lucide-react'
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { slugify } from '@/lib/utils'
import { UploadButton } from '@uploadthing/react'
import type { OurFileRouter } from '@/app/api/uploadthing/core'

interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  image: string | null
  parentId: string | null
  children: Category[]
  _count: { products: number }
}

interface CategoryFormData {
  id?: string
  name: string
  slug: string
  description: string
  image: string | null
  parentId: string | null
}

const emptyForm: CategoryFormData = {
  name: '',
  slug: '',
  description: '',
  image: null,
  parentId: null,
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const [dialogOpen, setDialogOpen] = useState(false)
  const [formData, setFormData] = useState<CategoryFormData>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const fetchCategories = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/categories')
      const json = await res.json()
      if (json.success) setCategories(json.data as Category[])
    } catch {
      toast.error('Failed to load categories')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchCategories() }, [fetchCategories])

  function openCreate(parentId?: string) {
    setFormData({ ...emptyForm, parentId: parentId ?? null })
    setDialogOpen(true)
  }

  function openEdit(cat: Category) {
    setFormData({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description ?? '',
      image: cat.image,
      parentId: cat.parentId,
    })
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
      toast.error('Category name is required')
      return
    }
    setSaving(true)
    try {
      const url = formData.id ? `/api/admin/categories/${formData.id}` : '/api/admin/categories'
      const method = formData.id ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          slug: formData.slug || slugify(formData.name),
          description: formData.description || null,
          image: formData.image,
          parentId: formData.parentId || null,
        }),
      })
      const json = await res.json()
      if (!json.success) {
        toast.error(json.error ?? 'Failed to save')
        return
      }
      toast.success(formData.id ? 'Category updated' : 'Category created')
      closeDialog()
      fetchCategories()
    } catch {
      toast.error('Failed to save category')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    setDeleteLoading(true)
    try {
      const res = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' })
      const json = await res.json()
      if (!json.success) {
        toast.error(json.error ?? 'Failed to delete')
        return
      }
      toast.success('Category deleted')
      setDeleteId(null)
      fetchCategories()
    } catch {
      toast.error('Failed to delete category')
    } finally {
      setDeleteLoading(false)
    }
  }

  function toggleExpand(id: string) {
    setExpanded(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function CategoryRow({ cat, depth = 0 }: { cat: Category; depth?: number }) {
    const isExpanded = expanded.has(cat.id)
    const hasChildren = cat.children.length > 0

    return (
      <>
        <tr className="border-b border-outline-variant hover:bg-blush-tint/40">
          <td className="px-4 py-3">
            <div className="flex items-center gap-2" style={{ paddingLeft: `${depth * 20}px` }}>
              {hasChildren ? (
                <button
                  type="button"
                  onClick={() => toggleExpand(cat.id)}
                  className="text-plum/55 hover:text-rose-deep"
                >
                  <ChevronRight
                    className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                  />
                </button>
              ) : (
                <div className="w-4" />
              )}

              {/* Image */}
              <div className="w-8 h-8 border border-outline-variant rounded bg-blush-tint/40 flex items-center justify-center overflow-hidden flex-shrink-0">
                {cat.image ? (
                  <Image src={cat.image} alt={cat.name} width={32} height={32} className="object-contain" />
                ) : (
                  depth === 0
                    ? <FolderOpen className="w-4 h-4 text-rose-deep" />
                    : <Folder className="w-3.5 h-3.5 text-plum/55" />
                )}
              </div>

              <div>
                <p className={`text-sm font-semibold text-plum ${depth > 0 ? 'font-normal text-plum/85' : ''}`}>
                  {cat.name}
                </p>
                <p className="text-[11px] text-plum/55 font-mono">{cat.slug}</p>
              </div>
            </div>
          </td>
          <td className="px-4 py-3">
            {cat.parentId === null ? (
              <Badge className="bg-blush-tint text-rose-deep border-0 text-[11px]">Parent</Badge>
            ) : (
              <Badge variant="outline" className="text-[11px] text-plum/65">Sub-category</Badge>
            )}
          </td>
          <td className="px-4 py-3 text-sm text-plum/75">
            {cat._count.products} product{cat._count.products !== 1 ? 's' : ''}
          </td>
          <td className="px-4 py-3">
            <p className="text-xs text-plum/65 max-w-xs truncate">
              {cat.description ?? '—'}
            </p>
          </td>
          <td className="px-4 py-3">
            <div className="flex items-center gap-1 justify-end">
              {cat.parentId === null && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => openCreate(cat.id)}
                  className="h-7 px-2 text-xs text-plum/65 hover:text-rose-deep hover:bg-blush-tint"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Sub
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => openEdit(cat)}
                className="h-7 px-2 text-xs text-rose-deep hover:bg-blush-tint"
              >
                <Edit className="w-3.5 h-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setDeleteId(cat.id)}
                className="h-7 px-2 text-xs text-red-400 hover:text-red-600 hover:bg-red-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </td>
        </tr>
        {/* Children */}
        {isExpanded && cat.children.map(child => (
          <CategoryRow key={child.id} cat={child} depth={depth + 1} />
        ))}
      </>
    )
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-plum">Categories</h1>
          <p className="text-sm text-plum/65 mt-0.5">
            {categories.length} parent categories
          </p>
        </div>
        <Button
          onClick={() => openCreate()}
          className="bg-rose-deep hover:bg-plum text-white text-sm gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </Button>
      </div>

      {/* Table */}
      <div className="bg-white border border-outline-variant rounded overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-cream border-b border-outline-variant">
                <th className="px-4 py-2.5 text-left text-xs font-bold text-plum/65 uppercase tracking-wide">Category</th>
                <th className="px-4 py-2.5 text-left text-xs font-bold text-plum/65 uppercase tracking-wide">Type</th>
                <th className="px-4 py-2.5 text-left text-xs font-bold text-plum/65 uppercase tracking-wide">Products</th>
                <th className="px-4 py-2.5 text-left text-xs font-bold text-plum/65 uppercase tracking-wide">Description</th>
                <th className="px-4 py-2.5 text-right text-xs font-bold text-plum/65 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-outline-variant">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Skeleton className="w-8 h-8 rounded" />
                        <div>
                          <Skeleton className="h-4 w-32 mb-1" />
                          <Skeleton className="h-3 w-20" />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><Skeleton className="h-5 w-16" /></td>
                    <td className="px-4 py-3"><Skeleton className="h-4 w-12" /></td>
                    <td className="px-4 py-3"><Skeleton className="h-4 w-40" /></td>
                    <td className="px-4 py-3"><Skeleton className="h-7 w-20 ml-auto" /></td>
                  </tr>
                ))
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12">
                    <FolderOpen className="w-10 h-10 text-plum/40 mx-auto mb-3" />
                    <p className="text-sm text-plum/65">No categories yet</p>
                    <Button variant="outline" size="sm" className="mt-3 text-xs" onClick={() => openCreate()}>
                      Create first category
                    </Button>
                  </td>
                </tr>
              ) : (
                categories.map(cat => (
                  <CategoryRow key={cat.id} cat={cat} />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={open => !open && closeDialog()}>
        <DialogContent className="bg-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">
              {formData.id ? 'Edit Category' : 'Create Category'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <Label className="text-xs font-semibold text-plum/85 mb-1 block">
                Name <span className="text-red-500">*</span>
              </Label>
              <Input
                value={formData.name}
                onChange={e => handleNameChange(e.target.value)}
                placeholder="e.g. Laptops"
                className="border-outline-variant text-sm"
              />
            </div>

            <div>
              <Label className="text-xs font-semibold text-plum/85 mb-1 block">
                URL Slug <span className="text-red-500">*</span>
              </Label>
              <div className="flex gap-2">
                <Input
                  value={formData.slug}
                  onChange={e => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                  placeholder="laptops"
                  className="border-outline-variant text-sm font-mono"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setFormData(prev => ({ ...prev, slug: slugify(prev.name) }))}
                  className="text-xs whitespace-nowrap border-outline-variant"
                >
                  Auto
                </Button>
              </div>
            </div>

            <div>
              <Label className="text-xs font-semibold text-plum/85 mb-1 block">Description</Label>
              <Input
                value={formData.description}
                onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Short description (optional)"
                className="border-outline-variant text-sm"
              />
            </div>

            <div>
              <Label className="text-xs font-semibold text-plum/85 mb-1 block">Parent Category</Label>
              <Select
                value={formData.parentId ?? ''}
                onValueChange={v => setFormData(prev => ({ ...prev, parentId: v || null }))}
              >
                <SelectTrigger className="border-outline-variant text-sm">
                  <SelectValue placeholder="No parent (top-level category)" />
                </SelectTrigger>
                <SelectContent>
                  {/* <SelectItem value="">No parent (top-level)</SelectItem> */}
                  {categories
                    .filter(c => c.id !== formData.id)
                    .map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))
                  }
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs font-semibold text-plum/85 mb-1 block">Category Image</Label>
              {formData.image && (
                <div className="relative w-16 h-16 border border-outline-variant rounded mb-2 overflow-hidden bg-blush-tint/40">
                  <Image src={formData.image} alt="Category" fill className="object-contain p-1" />
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, image: null }))}
                    className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center"
                  >
                    ×
                  </button>
                </div>
              )}
              {!formData.image && (
                <UploadButton<OurFileRouter, 'categoryImage'>
                  endpoint="categoryImage"
                  onClientUploadComplete={res => {
                    if (res[0]) setFormData(prev => ({ ...prev, image: res[0].url }))
                    toast.success('Image uploaded')
                  }}
                  onUploadError={err => {toast.error(`Upload failed: ${err.message}`)}}
                  appearance={{
                    button: 'bg-rose-deep hover:bg-plum text-white text-xs px-3 py-1.5 rounded-sm',
                  }}
                />
              )}
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={closeDialog}
              disabled={saving}
              className="text-sm border-outline-variant"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || !formData.name.trim()}
              className="bg-rose-deep hover:bg-plum text-white text-sm"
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
            <DialogTitle className="text-base font-bold text-red-600">Delete Category?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-plum/75 py-2">
            This will permanently delete the category. This action cannot be undone.
            Categories with products or sub-categories cannot be deleted.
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