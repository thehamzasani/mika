// src/app/(dashboard)/admin/occasions/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Edit, Trash2, Sparkles, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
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

interface Occasion {
  id: string
  name: string
  slug: string
  description: string | null
  sortOrder: number
  isActive: boolean
  _count: { products: number }
}

interface OccasionFormData {
  id?: string
  name: string
  slug: string
  description: string
  sortOrder: number
  isActive: boolean
}

const emptyForm: OccasionFormData = {
  name: '',
  slug: '',
  description: '',
  sortOrder: 0,
  isActive: true,
}

export default function AdminOccasionsPage() {
  const [occasions, setOccasions] = useState<Occasion[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [formData, setFormData] = useState<OccasionFormData>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Occasion | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const fetchOccasions = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/occasions')
      const json = await res.json()
      if (json.success) setOccasions(json.data as Occasion[])
    } catch {
      toast.error('Failed to load occasions')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOccasions()
  }, [fetchOccasions])

  function openCreate() {
    setFormData({ ...emptyForm, sortOrder: occasions.length })
    setDialogOpen(true)
  }

  function openEdit(occasion: Occasion) {
    setFormData({
      id: occasion.id,
      name: occasion.name,
      slug: occasion.slug,
      description: occasion.description ?? '',
      sortOrder: occasion.sortOrder,
      isActive: occasion.isActive,
    })
    setDialogOpen(true)
  }

  function closeDialog() {
    setDialogOpen(false)
    setFormData(emptyForm)
  }

  async function handleSave() {
    if (!formData.name.trim()) {
      toast.error('Occasion name is required')
      return
    }
    setSaving(true)
    try {
      const url = formData.id
        ? `/api/admin/occasions/${formData.id}`
        : '/api/admin/occasions'
      const method = formData.id ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          slug: formData.slug || slugify(formData.name),
          description: formData.description || null,
          sortOrder: Number(formData.sortOrder) || 0,
          isActive: formData.isActive,
        }),
      })
      const json = await res.json()
      if (!json.success) {
        toast.error(json.error ?? 'Failed to save occasion')
        return
      }
      toast.success(formData.id ? 'Occasion updated' : 'Occasion created')
      closeDialog()
      fetchOccasions()
    } catch {
      toast.error('Failed to save occasion')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleteLoading(true)
    try {
      const res = await fetch(`/api/admin/occasions/${deleteTarget.id}`, {
        method: 'DELETE',
      })
      const json = await res.json()
      if (!json.success) {
        toast.error(json.error ?? 'Failed to delete occasion')
        return
      }
      toast.success('Occasion deleted')
      setDeleteTarget(null)
      fetchOccasions()
    } catch {
      toast.error('Failed to delete occasion')
    } finally {
      setDeleteLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl p-5 pt-20 sm:p-6 lg:pt-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-headline-md font-semibold text-plum">
            Occasions
          </h1>
          <p className="mt-0.5 text-body-md text-muted-foreground">
            {occasions.length} occasion{occasions.length === 1 ? '' : 's'} ·
            shown in store filters and on the homepage
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="size-4" aria-hidden="true" />
          Add Occasion
        </Button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-outline-variant bg-white shadow-soft">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-cream hover:bg-cream">
                <TableHead className="text-xs font-bold uppercase tracking-wide text-plum/60">
                  Occasion
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wide text-plum/60">
                  Slug
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wide text-plum/60">
                  Products
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wide text-plum/60">
                  Order
                </TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wide text-plum/60">
                  Status
                </TableHead>
                <TableHead className="text-right text-xs font-bold uppercase tracking-wide text-plum/60">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <Skeleton className="h-4 w-28" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-12" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-8" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-14" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="ml-auto h-7 w-20" />
                    </TableCell>
                  </TableRow>
                ))
              ) : occasions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center">
                    <Sparkles
                      className="mx-auto mb-3 size-10 text-outline"
                      aria-hidden="true"
                    />
                    <p className="text-body-md text-muted-foreground">
                      No occasions yet
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-3"
                      onClick={openCreate}
                    >
                      Add first occasion
                    </Button>
                  </TableCell>
                </TableRow>
              ) : (
                occasions.map((occasion) => (
                  <TableRow
                    key={occasion.id}
                    className="border-b border-outline-variant/60 hover:bg-blush-tint/30"
                  >
                    <TableCell>
                      <p className="text-title-sm text-plum">{occasion.name}</p>
                      {occasion.description && (
                        <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-muted-foreground">
                          {occasion.description}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-xs text-muted-foreground">
                        {occasion.slug}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-body-md text-plum/80">
                        {occasion._count.products}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-body-md tabular-nums text-plum/80">
                        {occasion.sortOrder}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          occasion.isActive
                            ? 'bg-mint-tint text-mint-foreground'
                            : 'bg-cream text-plum/60'
                        }`}
                      >
                        {occasion.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEdit(occasion)}
                          className="h-8 px-2 text-xs text-rose-deep hover:bg-blush-tint"
                        >
                          <Edit className="mr-1 size-3.5" aria-hidden="true" />
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteTarget(occasion)}
                          className="h-8 px-2 text-xs text-status-error hover:bg-blush-tint"
                          aria-label={`Delete ${occasion.name}`}
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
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

      {/* Create/Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-title-md text-plum">
              {formData.id ? 'Edit Occasion' : 'Add Occasion'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <Label className="mb-1 block text-xs font-semibold text-plum">
                Occasion Name <span className="text-status-error">*</span>
              </Label>
              <Input
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    name: e.target.value,
                    slug: !prev.id ? slugify(e.target.value) : prev.slug,
                  }))
                }
                placeholder="e.g. Eid"
                className="border-outline-variant bg-cream text-sm"
              />
            </div>

            <div>
              <Label className="mb-1 block text-xs font-semibold text-plum">
                URL Slug
              </Label>
              <div className="flex gap-2">
                <Input
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, slug: e.target.value }))
                  }
                  placeholder="eid"
                  className="border-outline-variant bg-cream font-mono text-sm"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      slug: slugify(prev.name),
                    }))
                  }
                  className="whitespace-nowrap"
                >
                  Auto
                </Button>
              </div>
            </div>

            <div>
              <Label className="mb-1 block text-xs font-semibold text-plum">
                Short Description
              </Label>
              <Input
                value={formData.description}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Twirl-ready frocks for Eid celebrations"
                className="border-outline-variant bg-cream text-sm"
              />
            </div>

            <div className="grid grid-cols-2 items-end gap-4">
              <div>
                <Label className="mb-1 block text-xs font-semibold text-plum">
                  Sort Order
                </Label>
                <Input
                  type="number"
                  min={0}
                  value={formData.sortOrder}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      sortOrder: Number(e.target.value) || 0,
                    }))
                  }
                  className="border-outline-variant bg-cream text-sm tabular-nums"
                />
              </div>
              <div className="flex items-center justify-between rounded-xl border border-outline-variant bg-cream px-3 py-2.5">
                <Label htmlFor="occasion-active" className="text-sm text-plum">
                  Active
                </Label>
                <Switch
                  id="occasion-active"
                  checked={formData.isActive}
                  onCheckedChange={(v) =>
                    setFormData((prev) => ({ ...prev, isActive: v }))
                  }
                />
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={closeDialog} disabled={saving}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || !formData.name.trim()}
            >
              {saving ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  Saving...
                </>
              ) : formData.id ? (
                'Update'
              ) : (
                'Create'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-heading text-title-md text-plum">
              Delete occasion?
            </DialogTitle>
          </DialogHeader>
          <p className="py-2 text-body-md text-plum/80">
            Delete <strong>{deleteTarget?.name}</strong>? Products tagged with
            this occasion will stay live; they just won&rsquo;t show this
            occasion tag anymore.
          </p>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleteLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDelete}
              disabled={deleteLoading}
              className="bg-status-error text-white hover:bg-status-error/90"
            >
              {deleteLoading ? (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              ) : (
                'Delete'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
