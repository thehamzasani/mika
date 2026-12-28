// src/components/admin/ProductForm.tsx
'use client'

import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
  Plus,
  Trash2,
  RefreshCw,
  X,
  ChevronDown,
  ChevronUp,
  ImageIcon,
  Save,
  AlertCircle,
  Ruler,
  Palette,
  Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { slugify } from '@/lib/utils'
import { UploadButton } from '@uploadthing/react'
import type { OurFileRouter } from '@/app/api/uploadthing/core'

export interface CategoryOption {
  id: string
  name: string
  slug: string
  parentId: string | null
  children?: CategoryOption[]
}

export interface BrandOption {
  id: string
  name: string
  slug: string
}

export interface SizeOptionData {
  id: string
  label: string
  ageGroup: string
}

export interface OccasionOption {
  id: string
  name: string
  slug: string
}

interface VariantInitial {
  id?: string
  colorId?: string | null
  colorName?: string | null
  sizeId?: string | null
  name?: string
  value?: string
  priceModifier: number
  stock: number
  sku?: string | null
  isActive: boolean
}

interface ColorInitial {
  id?: string
  name: string
  hex: string
  images: string[]
  sortOrder?: number
  isActive?: boolean
}

interface SizeChartInitial {
  sizeId: string
  chest: number | null
  length: number | null
  unit: string
}

export interface ProductFormInitialData {
  id?: string
  name?: string
  slug?: string
  description?: string
  fabric?: string | null
  careInstructions?: string | null
  categoryId?: string
  brandId?: string | null
  price?: number
  comparePrice?: number | null
  sku?: string
  stock?: number
  images?: string[]
  isFeatured?: boolean
  isActive?: boolean
  colors?: ColorInitial[]
  variants?: VariantInitial[]
  sizeChart?: SizeChartInitial[]
  occasionIds?: string[]
}

interface ProductFormProps {
  productId?: string
  initialData?: ProductFormInitialData
  categories: CategoryOption[]
  brands: BrandOption[]
  sizeOptions: SizeOptionData[]
  occasions: OccasionOption[]
}

interface CoreFormValues {
  name: string
  slug: string
  description: string
  fabric: string
  careInstructions: string
  categoryId: string
  brandId: string
  price: string
  comparePrice: string
  sku: string
  stock: string
  isFeatured: boolean
  isActive: boolean
}

interface ColorRow {
  key: string
  id?: string
  name: string
  hex: string
  images: string[]
}

interface VariantCell {
  variantId?: string
  stock: number
  priceModifier: number
  sku: string
  isActive: boolean
}

const EMPTY_CELL: VariantCell = {
  variantId: undefined,
  stock: 0,
  priceModifier: 0,
  sku: '',
  isActive: true,
}

const inputClass = 'border-outline-variant bg-cream text-sm text-plum'

function cellKey(colorKey: string, sizeId: string) {
  return `${colorKey}::${sizeId}`
}

export function ProductForm({
  productId,
  initialData,
  categories,
  brands,
  sizeOptions,
  occasions,
}: ProductFormProps) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(['basic', 'category', 'pricing', 'images', 'colors', 'sizes'])
  )
  const keyCounter = useRef(0)
  const nextKey = () => `color-${Date.now()}-${keyCounter.current++}`

  // ── Core fields ────────────────────────────────────────────────────────────
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CoreFormValues>({
    defaultValues: {
      name: initialData?.name ?? '',
      slug: initialData?.slug ?? '',
      description: initialData?.description ?? '',
      fabric: initialData?.fabric ?? '',
      careInstructions: initialData?.careInstructions ?? '',
      categoryId: initialData?.categoryId ?? '',
      brandId: initialData?.brandId ?? 'none',
      price: initialData?.price !== undefined ? String(initialData.price) : '',
      comparePrice:
        initialData?.comparePrice !== null && initialData?.comparePrice !== undefined
          ? String(initialData.comparePrice)
          : '',
      sku: initialData?.sku ?? '',
      stock: String(initialData?.stock ?? 0),
      isFeatured: initialData?.isFeatured ?? false,
      isActive: initialData?.isActive ?? true,
    },
  })

  // ── Product images ─────────────────────────────────────────────────────────
  const [images, setImages] = useState<string[]>(initialData?.images ?? [])
  const [imageUrlInput, setImageUrlInput] = useState('')

  // ── Colours ────────────────────────────────────────────────────────────────
  const initialColors: ColorRow[] = (initialData?.colors ?? []).map((color) => ({
    key: nextKey(),
    id: color.id,
    name: color.name,
    hex: color.hex,
    images: color.images ?? [],
  }))
  const [colors, setColors] = useState<ColorRow[]>(initialColors)
  const colorKeyById = new Map<string, string>(
    initialColors.filter((c) => c.id).map((c) => [c.id as string, c.key])
  )
  const colorKeyByName = new Map<string, string>(
    initialColors.map((c) => [c.name.toLowerCase(), c.key])
  )
  const [colorImageInputs, setColorImageInputs] = useState<Record<string, string>>({})

  // ── Sizes + stock matrix ───────────────────────────────────────────────────
  const [selectedSizeIds, setSelectedSizeIds] = useState<string[]>(() =>
    Array.from(
      new Set(
        [
          ...(initialData?.variants ?? []).map((v) => v.sizeId).filter(Boolean),
          ...(initialData?.sizeChart ?? []).map((r) => r.sizeId),
        ] as string[]
      )
    )
  )
  const [variantMatrix, setVariantMatrix] = useState<Record<string, VariantCell>>(
    () => {
      const matrix: Record<string, VariantCell> = {}
      for (const variant of initialData?.variants ?? []) {
        if (!variant.sizeId) continue
        let colorKey: string | undefined
        if (variant.colorId) colorKey = colorKeyById.get(variant.colorId)
        if (!colorKey && variant.colorName) {
          colorKey = colorKeyByName.get(variant.colorName.toLowerCase())
        }
        if (!colorKey) continue
        matrix[cellKey(colorKey, variant.sizeId)] = {
          variantId: variant.id,
          stock: variant.stock ?? 0,
          priceModifier: variant.priceModifier ?? 0,
          sku: variant.sku ?? '',
          isActive: variant.isActive ?? true,
        }
      }
      return matrix
    }
  )

  // ── Size chart ─────────────────────────────────────────────────────────────
  const initialChart = initialData?.sizeChart ?? []
  const [chartEnabled, setChartEnabled] = useState(initialChart.length > 0)
  const [chartUnit, setChartUnit] = useState(initialChart[0]?.unit ?? 'in')
  const [chartData, setChartData] = useState<
    Record<string, { chest: string; length: string }>
  >(() => {
    const data: Record<string, { chest: string; length: string }> = {}
    for (const row of initialChart) {
      data[row.sizeId] = {
        chest: row.chest !== null && row.chest !== undefined ? String(row.chest) : '',
        length:
          row.length !== null && row.length !== undefined ? String(row.length) : '',
      }
    }
    return data
  })

  // ── Occasions ──────────────────────────────────────────────────────────────
  const [selectedOccasionIds, setSelectedOccasionIds] = useState<string[]>(
    initialData?.occasionIds ?? []
  )

  const watchedName = watch('name')
  const watchedIsFeatured = watch('isFeatured')
  const watchedIsActive = watch('isActive')
  const watchedCategoryId = watch('categoryId')
  const watchedBrandId = watch('brandId')
  const hadColors = (initialData?.colors?.length ?? 0) > 0

  function toggleSection(key: string) {
    setExpandedSections((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function autoGenerateSlug() {
    if (watchedName) setValue('slug', slugify(watchedName))
  }

  // Images helpers
  function addImageUrl() {
    const url = imageUrlInput.trim()
    if (!url) return
    if (images.length >= 8) {
      toast.error('Maximum 8 product images')
      return
    }
    if (!url.startsWith('/') && !/^https?:\/\//i.test(url)) {
      toast.error('Enter a valid image URL or /images/... path')
      return
    }
    if (images.includes(url)) {
      toast.error('That image is already added')
      return
    }
    setImages((prev) => [...prev, url])
    setImageUrlInput('')
  }

  // Colour helpers
  function addColor() {
    setColors((prev) => [
      ...prev,
      { key: nextKey(), name: '', hex: '#F4B6C2', images: [] },
    ])
  }

  function updateColor(key: string, patch: Partial<ColorRow>) {
    setColors((prev) =>
      prev.map((color) => (color.key === key ? { ...color, ...patch } : color))
    )
  }

  function removeColor(key: string) {
    setColors((prev) => prev.filter((color) => color.key !== key))
    setVariantMatrix((prev) => {
      const next: Record<string, VariantCell> = {}
      for (const [k, v] of Object.entries(prev)) {
        if (!k.startsWith(`${key}::`)) next[k] = v
      }
      return next
    })
  }

  function addColorImage(colorKey: string) {
    const url = (colorImageInputs[colorKey] ?? '').trim()
    if (!url) return
    if (!url.startsWith('/') && !/^https?:\/\//i.test(url)) {
      toast.error('Enter a valid image URL or /images/... path')
      return
    }
    const color = colors.find((c) => c.key === colorKey)
    if (!color) return
    if (color.images.includes(url)) {
      toast.error('That image is already added for this colour')
      return
    }
    updateColor(colorKey, { images: [...color.images, url] })
    setColorImageInputs((prev) => ({ ...prev, [colorKey]: '' }))
  }

  function removeColorImage(colorKey: string, index: number) {
    const color = colors.find((c) => c.key === colorKey)
    if (!color) return
    updateColor(colorKey, { images: color.images.filter((_, i) => i !== index) })
  }

  // Size helpers
  function toggleSize(sizeId: string) {
    setSelectedSizeIds((prev) =>
      prev.includes(sizeId) ? prev.filter((id) => id !== sizeId) : [...prev, sizeId]
    )
  }

  function updateCell(
    colorKey: string,
    sizeId: string,
    field: 'stock' | 'priceModifier' | 'sku' | 'isActive',
    value: number | string | boolean
  ) {
    const key = cellKey(colorKey, sizeId)
    setVariantMatrix((prev) => {
      const current = prev[key] ?? { ...EMPTY_CELL }
      return {
        ...prev,
        [key]: { ...current, [field]: value } as VariantCell,
      }
    })
  }

  function updateChart(sizeId: string, field: 'chest' | 'length', value: string) {
    setChartData((prev) => ({
      ...prev,
      [sizeId]: {
        chest: prev[sizeId]?.chest ?? '',
        length: prev[sizeId]?.length ?? '',
        [field]: value,
      },
    }))
  }

  function toggleOccasion(id: string) {
    setSelectedOccasionIds((prev) =>
      prev.includes(id) ? prev.filter((o) => o !== id) : [...prev, id]
    )
  }

  const orderedSelectedSizes = sizeOptions.filter((s) =>
    selectedSizeIds.includes(s.id)
  )

  const totalVariantStock = colors.reduce((sum, color) => {
    return (
      sum +
      orderedSelectedSizes.reduce((colorSum, size) => {
        const cell = variantMatrix[cellKey(color.key, size.id)]
        if (!cell || cell.isActive === false) return colorSum
        return colorSum + (Number(cell.stock) || 0)
      }, 0)
    )
  }, 0)

  async function onSubmit(values: CoreFormValues, continueEditing = false) {
    const trimmedName = values.name.trim()
    if (trimmedName.length < 2) {
      toast.error('Product name must be at least 2 characters')
      return
    }
    if (!values.slug.trim()) {
      toast.error('Slug is required')
      return
    }
    if (values.description.trim().length < 10) {
      toast.error('Description must be at least 10 characters')
      return
    }
    if (!values.categoryId) {
      toast.error('Select a category')
      return
    }
    if (!values.price || Number(values.price) <= 0) {
      toast.error('Enter a sale price greater than 0')
      return
    }
    if (!values.sku.trim()) {
      toast.error('SKU is required')
      return
    }

    const cleanColors = colors.map((color) => ({
      ...color,
      name: color.name.trim(),
    }))
    for (const color of cleanColors) {
      if (!color.name) {
        toast.error('Every colour needs a name')
        return
      }
      if (!/^#[0-9a-fA-F]{6}$/.test(color.hex)) {
        toast.error(`Enter a valid hex colour for ${color.name} (e.g. #F4B6C2)`)
        return
      }
    }
    const lowerNames = cleanColors.map((c) => c.name.toLowerCase())
    if (new Set(lowerNames).size !== lowerNames.length) {
      toast.error('Each colour name must be unique')
      return
    }

    const variantsPayload = cleanColors.flatMap((color) =>
      orderedSelectedSizes.map((size) => {
        const cell = variantMatrix[cellKey(color.key, size.id)] ?? EMPTY_CELL
        return {
          ...(cell.variantId ? { id: cell.variantId } : {}),
          colorName: color.name,
          ...(color.id ? { colorId: color.id } : {}),
          sizeId: size.id,
          name: 'Colour',
          value: `${color.name} · ${size.label}`,
          stock: Math.max(0, Math.floor(Number(cell.stock) || 0)),
          priceModifier: Number(cell.priceModifier) || 0,
          sku: cell.sku.trim() || null,
          isActive: cell.isActive !== false,
        }
      })
    )

    const sizeChartPayload = chartEnabled
      ? orderedSelectedSizes
          .map((size) => {
            const row = chartData[size.id]
            const chest = row?.chest?.trim()
            const length = row?.length?.trim()
            if (!chest && !length) return null
            return {
              sizeId: size.id,
              chest: chest ? Number(chest) : null,
              length: length ? Number(length) : null,
              unit: chartUnit || 'in',
            }
          })
          .filter(Boolean)
      : []

    const payload: Record<string, unknown> = {
      name: trimmedName,
      slug: values.slug.trim(),
      description: values.description.trim(),
      fabric: values.fabric.trim() || null,
      careInstructions: values.careInstructions.trim() || null,
      categoryId: values.categoryId,
      brandId: values.brandId && values.brandId !== 'none' ? values.brandId : null,
      price: Number(values.price),
      comparePrice: values.comparePrice ? Number(values.comparePrice) : null,
      sku: values.sku.trim(),
      stock: Math.max(0, Math.floor(Number(values.stock) || 0)),
      images,
      isFeatured: values.isFeatured,
      isActive: values.isActive,
      colors: cleanColors.map((color, index) => ({
        ...(color.id ? { id: color.id } : {}),
        name: color.name,
        hex: color.hex,
        images: color.images,
        sortOrder: index,
        isActive: true,
      })),
      sizeChart: sizeChartPayload,
      occasionIds: selectedOccasionIds,
    }

    // Only send variants when the product uses the colour × size model, OR
    // when clearing colours from a product that used to have them.
    if (cleanColors.length > 0) {
      payload.variants = variantsPayload
    } else if (hadColors) {
      payload.variants = []
    }

    setSaving(true)
    try {
      const url = productId ? `/api/admin/products/${productId}` : '/api/admin/products'
      const method = productId ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await res.json()

      if (!json.success) {
        toast.error(json.error ?? 'Failed to save product')
        return
      }

      toast.success(productId ? 'Product updated' : 'Product created')

      if (!continueEditing) {
        router.push('/admin/products')
        router.refresh()
      } else {
        const savedId = (json.data as { id?: string })?.id ?? productId
        if (savedId && !productId) {
          router.push(`/admin/products/${savedId}/edit`)
        } else {
          router.refresh()
        }
      }
    } catch {
      toast.error('Failed to save product')
    } finally {
      setSaving(false)
    }
  }

  function SectionHeader({
    title,
    sectionKey,
    description,
  }: {
    title: string
    sectionKey: string
    description?: string
  }) {
    const isExpanded = expandedSections.has(sectionKey)
    return (
      <button
        type="button"
        onClick={() => toggleSection(sectionKey)}
        className="flex w-full items-center justify-between px-4 py-3.5 text-left transition-colors hover:bg-blush-tint/30"
      >
        <div>
          <h3 className="font-heading text-title-sm font-semibold text-plum">
            {title}
          </h3>
          {description && (
            <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
          )}
        </div>
        {isExpanded ? (
          <ChevronUp className="size-4 text-outline" aria-hidden="true" />
        ) : (
          <ChevronDown className="size-4 text-outline" aria-hidden="true" />
        )}
      </button>
    )
  }

  const sectionClass =
    'overflow-hidden rounded-2xl border border-outline-variant bg-white shadow-soft'

  const sizeGroups = sizeOptions.reduce<Record<string, SizeOptionData[]>>(
    (acc, size) => {
      const group = acc[size.ageGroup] ?? []
      group.push(size)
      acc[size.ageGroup] = group
      return acc
    },
    {}
  )

  return (
    <form onSubmit={handleSubmit((data) => onSubmit(data))} className="space-y-4">
      {/* Basic info */}
      <div className={sectionClass}>
        <SectionHeader title="Basic Information" sectionKey="basic" />
        {expandedSections.has('basic') && (
          <div className="space-y-4 border-t border-outline-variant p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label className="mb-1 block text-xs font-semibold text-plum">
                  Product Name <span className="text-status-error">*</span>
                </Label>
                <Input
                  {...register('name')}
                  placeholder="e.g. Petal Twirl Frock"
                  className={inputClass}
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-status-error">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <Label className="mb-1 block text-xs font-semibold text-plum">
                  URL Slug <span className="text-status-error">*</span>
                </Label>
                <div className="flex gap-2">
                  <Input
                    {...register('slug')}
                    placeholder="petal-twirl-frock"
                    className={`${inputClass} font-mono`}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={autoGenerateSlug}
                    className="h-10 shrink-0 whitespace-nowrap"
                  >
                    <RefreshCw className="size-3.5" aria-hidden="true" />
                    Auto
                  </Button>
                </div>
              </div>
            </div>

            <div>
              <Label className="mb-1 block text-xs font-semibold text-plum">
                Description <span className="text-status-error">*</span>
              </Label>
              <Textarea
                {...register('description')}
                placeholder="Describe the frock: silhouette, sleeves, lining, twirl factor..."
                rows={5}
                className="resize-y border-outline-variant bg-cream text-sm text-plum"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-status-error">
                  {errors.description.message}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label className="mb-1 block text-xs font-semibold text-plum">
                  Fabric
                </Label>
                <Input
                  {...register('fabric')}
                  placeholder="e.g. 100% breathable cotton"
                  className={inputClass}
                />
              </div>
              <div>
                <Label className="mb-1 block text-xs font-semibold text-plum">
                  Care Instructions
                </Label>
                <Textarea
                  {...register('careInstructions')}
                  placeholder="Gentle machine wash cold, inside out..."
                  rows={2}
                  className="resize-y border-outline-variant bg-cream text-sm text-plum"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Category & occasions */}
      <div className={sectionClass}>
        <SectionHeader
          title="Category & Occasions"
          sectionKey="category"
          description="Where the frock appears in the catalogue and which occasions it suits"
        />
        {expandedSections.has('category') && (
          <div className="space-y-5 border-t border-outline-variant p-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label className="mb-1 block text-xs font-semibold text-plum">
                  Category <span className="text-status-error">*</span>
                </Label>
                <Select
                  value={watchedCategoryId || undefined}
                  onValueChange={(v) => setValue('categoryId', v)}
                >
                  <SelectTrigger className={inputClass}>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.length === 0 && (
                      <SelectItem value="" disabled>
                        No categories
                      </SelectItem>
                    )}
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id} className="font-semibold">
                        {cat.name}
                      </SelectItem>
                    ))}
                    {categories.flatMap((cat) =>
                      (cat.children ?? []).map((child) => (
                        <SelectItem key={child.id} value={child.id} className="pl-6">
                          └ {child.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="mb-1 block text-xs font-semibold text-plum">
                  Brand{' '}
                  <span className="font-normal text-muted-foreground">
                    (legacy, optional)
                  </span>
                </Label>
                <Select
                  value={watchedBrandId || 'none'}
                  onValueChange={(v) => setValue('brandId', v || 'none')}
                >
                  <SelectTrigger className={inputClass}>
                    <SelectValue placeholder="No brand" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No brand</SelectItem>
                    {brands.map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-plum">
                <Sparkles className="size-3.5 text-rose-deep" aria-hidden="true" />
                Occasions
              </Label>
              {occasions.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No occasions yet — add them under Admin → Occasions.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {occasions.map((occasion) => {
                    const active = selectedOccasionIds.includes(occasion.id)
                    return (
                      <button
                        key={occasion.id}
                        type="button"
                        onClick={() => toggleOccasion(occasion.id)}
                        aria-pressed={active}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                          active
                            ? 'border-rose-deep bg-rose-deep text-white'
                            : 'border-outline-variant bg-white text-plum hover:bg-blush-tint'
                        }`}
                      >
                        {occasion.name}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Pricing */}
      <div className={sectionClass}>
        <SectionHeader title="Pricing & Inventory" sectionKey="pricing" />
        {expandedSections.has('pricing') && (
          <div className="space-y-4 border-t border-outline-variant p-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label className="mb-1 block text-xs font-semibold text-plum">
                  Sale Price (PKR) <span className="text-status-error">*</span>
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-plum/50">
                    Rs.
                  </span>
                  <Input
                    {...register('price')}
                    type="number"
                    step="1"
                    min="0"
                    placeholder="1899"
                    className={`${inputClass} pl-9 tabular-nums`}
                  />
                </div>
                {errors.price && (
                  <p className="mt-1 text-xs text-status-error">
                    {errors.price.message}
                  </p>
                )}
              </div>

              <div>
                <Label className="mb-1 block text-xs font-semibold text-plum">
                  Original Price (PKR){' '}
                  <span className="text-[10px] font-normal text-muted-foreground">
                    optional strikethrough
                  </span>
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-plum/50">
                    Rs.
                  </span>
                  <Input
                    {...register('comparePrice')}
                    type="number"
                    step="1"
                    min="0"
                    placeholder="2499"
                    className={`${inputClass} pl-9 tabular-nums`}
                  />
                </div>
              </div>

              <div>
                <Label className="mb-1 block text-xs font-semibold text-plum">
                  SKU <span className="text-status-error">*</span>
                </Label>
                <Input
                  {...register('sku')}
                  placeholder="MK-FROCK-007"
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label className="mb-1 block text-xs font-semibold text-plum">
                  Base Stock Quantity
                  {colors.length > 0 && orderedSelectedSizes.length > 0 && (
                    <span className="ml-2 text-[10px] font-semibold text-rose-deep">
                      Auto from colour × size grid: {totalVariantStock}
                    </span>
                  )}
                </Label>
                <Input
                  {...register('stock')}
                  type="number"
                  min="0"
                  placeholder="0"
                  disabled={colors.length > 0 && orderedSelectedSizes.length > 0}
                  className={`${inputClass} tabular-nums disabled:opacity-60`}
                />
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Used only when a product has no colours/sizes.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-6">
              <div className="flex items-center gap-2">
                <Switch
                  checked={watchedIsFeatured}
                  onCheckedChange={(v) => setValue('isFeatured', v)}
                  id="isFeatured"
                />
                <Label htmlFor="isFeatured" className="cursor-pointer text-sm text-plum">
                  Featured Product
                  <span className="ml-1 text-[10px] text-muted-foreground">
                    shown on homepage
                  </span>
                </Label>
              </div>

              <div className="flex items-center gap-2">
                <Switch
                  checked={watchedIsActive}
                  onCheckedChange={(v) => setValue('isActive', v)}
                  id="isActive"
                />
                <Label htmlFor="isActive" className="cursor-pointer text-sm text-plum">
                  Active
                  <span className="ml-1 text-[10px] text-muted-foreground">
                    visible in store
                  </span>
                </Label>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Product images */}
      <div className={sectionClass}>
        <SectionHeader
          title="Product Images"
          sectionKey="images"
          description="Up to 8 images. First image is the main image."
        />
        {expandedSections.has('images') && (
          <div className="space-y-3 border-t border-outline-variant p-4">
            {images.length > 0 ? (
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
                {images.map((img, index) => (
                  <div
                    key={`${img}-${index}`}
                    className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-outline-variant bg-cream"
                  >
                    <Image
                      src={img}
                      alt={`Product image ${index + 1}`}
                      fill
                      sizes="120px"
                      className="object-cover"
                    />
                    {index === 0 && (
                      <span className="absolute left-0 top-0 rounded-br-lg bg-rose-deep px-1.5 py-0.5 text-[9px] font-bold text-white">
                        Main
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== index))}
                      aria-label={`Remove image ${index + 1}`}
                      className="absolute right-1 top-1 hidden size-5 items-center justify-center rounded-full bg-status-error text-white group-hover:flex"
                    >
                      <X className="size-3" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border-2 border-dashed border-outline-variant p-6 text-center">
                <ImageIcon className="mx-auto mb-2 size-7 text-outline" aria-hidden="true" />
                <p className="text-xs text-muted-foreground">No images yet</p>
              </div>
            )}

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Input
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addImageUrl()
                  }
                }}
                placeholder="/images/demo/frock-1.svg or https://..."
                className={inputClass}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addImageUrl}
                className="h-10 shrink-0"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                Add image
              </Button>
            </div>

            {images.length < 8 && (
              <div>
                <UploadButton<OurFileRouter, 'productImages'>
                  endpoint="productImages"
                  onClientUploadComplete={(res) => {
                    const newUrls = res.map((r) => r.url)
                    setImages((prev) => [...prev, ...newUrls].slice(0, 8))
                    toast.success(`${newUrls.length} image(s) uploaded`)
                  }}
                  onUploadError={(err) => {
                    toast.error(`Upload failed: ${err.message}`)
                  }}
                  appearance={{
                    button: 'bg-rose-deep hover:bg-plum text-white text-xs px-4 py-2 rounded-full',
                    allowedContent: 'text-xs text-muted-foreground',
                  }}
                />
                <p className="mt-1 text-[11px] text-muted-foreground">
                  JPG, PNG, WebP up to 4MB each · Max {8 - images.length} more
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Colours */}
      <div className={sectionClass}>
        <SectionHeader
          title="Colours"
          sectionKey="colors"
          description="Each colour gets a swatch, optional photos, and its own stock per size"
        />
        {expandedSections.has('colors') && (
          <div className="space-y-4 border-t border-outline-variant p-4">
            {colors.length === 0 ? (
              <div className="flex items-start gap-2 rounded-xl border border-blush bg-blush-tint/60 p-3 text-xs text-plum">
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>
                  No colours yet. Add colours to sell this frock in multiple
                  colourways with per-colour photos.
                </span>
              </div>
            ) : (
              <div className="space-y-3">
                {colors.map((color, index) => (
                  <div
                    key={color.key}
                    className="rounded-xl border border-outline-variant bg-cream/50 p-3"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="color"
                        value={/^#[0-9a-fA-F]{6}$/.test(color.hex) ? color.hex : '#F4B6C2'}
                        onChange={(e) =>
                          updateColor(color.key, { hex: e.target.value.toUpperCase() })
                        }
                        aria-label={`Colour swatch ${index + 1}`}
                        className="h-9 w-10 cursor-pointer rounded-lg border border-outline-variant bg-white p-0.5"
                      />
                      <Input
                        value={color.hex}
                        onChange={(e) =>
                          updateColor(color.key, { hex: e.target.value.toUpperCase() })
                        }
                        placeholder="#F4B6C2"
                        className={`${inputClass} w-28 font-mono uppercase`}
                      />
                      <Input
                        value={color.name}
                        onChange={(e) => updateColor(color.key, { name: e.target.value })}
                        placeholder="Colour name, e.g. Rose Pink"
                        className={`${inputClass} min-w-[160px] flex-1`}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeColor(color.key)}
                        aria-label={`Remove colour ${color.name || index + 1}`}
                        className="size-9 text-status-error hover:bg-blush-tint"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </Button>
                    </div>

                    {/* Colour images */}
                    <div className="mt-3 space-y-2">
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-plum/60">
                        <Palette className="size-3.5" aria-hidden="true" />
                        Colour photos (optional — falls back to product images)
                      </p>
                      {color.images.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {color.images.map((img, imgIndex) => (
                            <div
                              key={`${img}-${imgIndex}`}
                              className="group relative h-16 w-12 overflow-hidden rounded-lg border border-outline-variant bg-white"
                            >
                              <Image
                                src={img}
                                alt={`${color.name || 'Colour'} image ${imgIndex + 1}`}
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => removeColorImage(color.key, imgIndex)}
                                aria-label={`Remove colour image ${imgIndex + 1}`}
                                className="absolute right-0.5 top-0.5 hidden size-4 items-center justify-center rounded-full bg-status-error text-white group-hover:flex"
                              >
                                <X className="size-2.5" aria-hidden="true" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="flex gap-2">
                        <Input
                          value={colorImageInputs[color.key] ?? ''}
                          onChange={(e) =>
                            setColorImageInputs((prev) => ({
                              ...prev,
                              [color.key]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault()
                              addColorImage(color.key)
                            }
                          }}
                          placeholder="/images/demo/petal-pink-1.svg or https://..."
                          className={`${inputClass} h-9 text-xs`}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => addColorImage(color.key)}
                          className="h-9 shrink-0"
                        >
                          <Plus className="size-3.5" aria-hidden="true" />
                          Photo
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <Button type="button" variant="outline" size="sm" onClick={addColor}>
              <Plus className="size-3.5" aria-hidden="true" />
              Add Colour
            </Button>
          </div>
        )}
      </div>

      {/* Sizes + stock grid */}
      <div className={sectionClass}>
        <SectionHeader
          title="Sizes & Stock"
          sectionKey="sizes"
          description="Pick available sizes, then set stock for each colour × size"
        />
        {expandedSections.has('sizes') && (
          <div className="space-y-5 border-t border-outline-variant p-4">
            {sizeOptions.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No size options configured. Run the Mika seed to create sizes
                0-1Y through 11-12Y.
              </p>
            ) : (
              <div className="space-y-3">
                {Object.entries(sizeGroups).map(([ageGroup, group]) => (
                  <div key={ageGroup} className="flex flex-wrap items-center gap-2">
                    <span className="w-16 text-[11px] font-bold uppercase tracking-wide text-plum/50">
                      {ageGroup}
                    </span>
                    {group.map((size) => {
                      const active = selectedSizeIds.includes(size.id)
                      return (
                        <button
                          key={size.id}
                          type="button"
                          onClick={() => toggleSize(size.id)}
                          aria-pressed={active}
                          className={`rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                            active
                              ? 'border-rose-deep bg-rose-deep text-white'
                              : 'border-outline-variant bg-white text-plum hover:bg-blush-tint'
                          }`}
                        >
                          {size.label}
                        </button>
                      )
                    })}
                  </div>
                ))}
              </div>
            )}

            {colors.length > 0 && orderedSelectedSizes.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-xs">
                  <thead>
                    <tr className="border-b border-outline-variant bg-cream">
                      <th className="px-3 py-2 text-left font-bold uppercase tracking-wide text-plum/60">
                        Colour
                      </th>
                      {orderedSelectedSizes.map((size) => (
                        <th
                          key={size.id}
                          className="px-2 py-2 text-center font-bold uppercase tracking-wide text-plum/60"
                        >
                          {size.label}
                        </th>
                      ))}
                      <th className="px-2 py-2 text-center font-bold uppercase tracking-wide text-plum/60">
                        Row total
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/60">
                    {colors.map((color) => {
                      const rowTotal = orderedSelectedSizes.reduce((sum, size) => {
                        const cell = variantMatrix[cellKey(color.key, size.id)]
                        return sum + (Number(cell?.stock) || 0)
                      }, 0)
                      return (
                        <tr key={color.key}>
                          <td className="px-3 py-2">
                            <div className="flex items-center gap-2">
                              <span
                                className="size-4 shrink-0 rounded-full border border-outline-variant"
                                style={{
                                  backgroundColor: /^#[0-9a-fA-F]{6}$/.test(color.hex)
                                    ? color.hex
                                    : '#F4B6C2',
                                }}
                                aria-hidden="true"
                              />
                              <span className="truncate font-semibold text-plum">
                                {color.name || 'Unnamed colour'}
                              </span>
                            </div>
                          </td>
                          {orderedSelectedSizes.map((size) => {
                            const key = cellKey(color.key, size.id)
                            const cell = variantMatrix[key] ?? EMPTY_CELL
                            return (
                              <td key={size.id} className="px-1.5 py-2">
                                <Input
                                  type="number"
                                  min={0}
                                  value={cell.stock}
                                  onChange={(e) =>
                                    updateCell(
                                      color.key,
                                      size.id,
                                      'stock',
                                      Math.max(0, Number(e.target.value) || 0)
                                    )
                                  }
                                  aria-label={`${color.name || 'Colour'} ${size.label} stock`}
                                  className="h-8 w-16 border-outline-variant bg-white px-2 text-center text-xs tabular-nums"
                                />
                              </td>
                            )
                          })}
                          <td className="px-2 py-2 text-center font-bold tabular-nums text-plum">
                            {rowTotal}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-outline-variant bg-blush-tint/50">
                      <td
                        colSpan={orderedSelectedSizes.length + 1}
                        className="px-3 py-2 text-right font-semibold text-plum"
                      >
                        Total stock (synced to product):
                      </td>
                      <td className="px-2 py-2 text-center font-bold tabular-nums text-rose-deep">
                        {totalVariantStock}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            ) : colors.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Add colours first to set stock per colour and size. Without
                colours, use the Base Stock field under Pricing.
              </p>
            ) : (
              <div className="flex items-start gap-2 rounded-xl bg-butter-tint px-3 py-2 text-xs text-butter-foreground">
                <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                Select at least one size to sell your colours.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Size chart */}
      <div className={sectionClass}>
        <SectionHeader
          title="Size Chart"
          sectionKey="sizechart"
          description="Optional chest & length measurements per size, shown on the product page"
        />
        {expandedSections.has('sizechart') && (
          <div className="space-y-4 border-t border-outline-variant p-4">
            <div className="flex items-center gap-2">
              <Switch
                id="chartEnabled"
                checked={chartEnabled}
                onCheckedChange={setChartEnabled}
              />
              <Label htmlFor="chartEnabled" className="cursor-pointer text-sm text-plum">
                Show a size chart on this product
              </Label>
            </div>

            {chartEnabled && (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <Label className="text-xs font-semibold text-plum">Unit</Label>
                  {['in', 'cm'].map((unit) => (
                    <button
                      key={unit}
                      type="button"
                      onClick={() => setChartUnit(unit)}
                      className={`rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                        chartUnit === unit
                          ? 'border-rose-deep bg-rose-deep text-white'
                          : 'border-outline-variant bg-white text-plum hover:bg-blush-tint'
                      }`}
                    >
                      {unit === 'in' ? 'Inches (in)' : 'Centimetres (cm)'}
                    </button>
                  ))}
                </div>

                {orderedSelectedSizes.length === 0 ? (
                  <div className="flex items-start gap-2 rounded-xl bg-butter-tint px-3 py-2 text-xs text-butter-foreground">
                    <Ruler className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                    Select sizes above first — chart rows appear for each selected size.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[380px] text-xs">
                      <thead>
                        <tr className="border-b border-outline-variant bg-cream">
                          <th className="px-3 py-2 text-left font-bold uppercase tracking-wide text-plum/60">
                            Size
                          </th>
                          <th className="px-3 py-2 text-left font-bold uppercase tracking-wide text-plum/60">
                            Chest ({chartUnit})
                          </th>
                          <th className="px-3 py-2 text-left font-bold uppercase tracking-wide text-plum/60">
                            Length ({chartUnit})
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant/60">
                        {orderedSelectedSizes.map((size) => (
                          <tr key={size.id}>
                            <td className="px-3 py-2 font-semibold text-plum">
                              {size.label}
                            </td>
                            <td className="px-2 py-1.5">
                              <Input
                                type="number"
                                step="0.1"
                                min={0}
                                value={chartData[size.id]?.chest ?? ''}
                                onChange={(e) =>
                                  updateChart(size.id, 'chest', e.target.value)
                                }
                                placeholder="e.g. 22"
                                className="h-8 w-24 border-outline-variant bg-white text-xs tabular-nums"
                              />
                            </td>
                            <td className="px-2 py-1.5">
                              <Input
                                type="number"
                                step="0.1"
                                min={0}
                                value={chartData[size.id]?.length ?? ''}
                                onChange={(e) =>
                                  updateChart(size.id, 'length', e.target.value)
                                }
                                placeholder="e.g. 26"
                                className="h-8 w-24 border-outline-variant bg-white text-xs tabular-nums"
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3 pb-8">
        <Button type="submit" disabled={saving} className="gap-2">
          <Save className="size-4" aria-hidden="true" />
          {saving ? 'Saving...' : productId ? 'Update Product' : 'Create Product'}
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={saving}
          onClick={handleSubmit((data) => onSubmit(data, true))}
        >
          Save &amp; Continue Editing
        </Button>

        <Button
          type="button"
          variant="ghost"
          onClick={() => router.push('/admin/products')}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}
