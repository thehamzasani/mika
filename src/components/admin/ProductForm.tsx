// src/components/admin/ProductForm.tsx
'use client'

import { useState, useCallback } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
    Plus, Trash2, RefreshCw, GripVertical, X, ChevronDown, ChevronUp,
    ImageIcon, Save, AlertCircle
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { productCreateSchema, type ProductCreateInput } from '@/lib/validations/product'
import { slugify, getProductImage } from '@/lib/utils'
import { UploadButton } from '@uploadthing/react'
import type { OurFileRouter } from '@/app/api/uploadthing/core'

interface Category {
    id: string
    name: string
    slug: string
    parentId: string | null
    children?: Category[]
}

interface Brand {
    id: string
    name: string
    slug: string
}

interface ProductFormProps {
    productId?: string
    initialData?: Partial<ProductCreateInput> & {
        id?: string
        variants?: Array<{
            id?: string
            name: string
            value: string
            priceModifier: number
            stock: number
            sku?: string | null
            isActive: boolean
        }>
    }
    categories: Category[]
    brands: Brand[]
}

export function ProductForm({ productId, initialData, categories, brands }: ProductFormProps) {
    const router = useRouter()
    const [saving, setSaving] = useState(false)
    const [expandedSections, setExpandedSections] = useState<Set<string>>(
        new Set(['basic', 'category', 'pricing', 'images', 'specs', 'variants'])
    )

    const defaultValues: ProductCreateInput = {
        name: initialData?.name ?? '',
        slug: initialData?.slug ?? '',
        description: initialData?.description ?? '',
        categoryId: initialData?.categoryId ?? '',
        brandId: initialData?.brandId ?? null,
        price: initialData?.price ?? 0,
        comparePrice: initialData?.comparePrice ?? null,
        sku: initialData?.sku ?? '',
        stock: initialData?.stock ?? 0,
        images: initialData?.images ?? [],
        isFeatured: initialData?.isFeatured ?? false,
        isActive: initialData?.isActive ?? true,
        specs: initialData?.specs ?? null,
        variants: (initialData?.variants ?? []).map(v => ({
            id: v.id,
            name: v.name,
            value: v.value,
            priceModifier: v.priceModifier,
            stock: v.stock,
            sku: v.sku ?? null,
            isActive: v.isActive,
        })),
    }

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        control,
        formState: { errors },
    } = useForm<ProductCreateInput>({
        resolver: zodResolver(productCreateSchema),
        defaultValues,
    })

    const { fields: variantFields, append: appendVariant, remove: removeVariant } = useFieldArray({
        control,
        name: 'variants',
    })

    const { fields: specFields, append: appendSpec, remove: removeSpec } = useFieldArray({
        control,
        // specs is Record<string,string> not array, so we manage it manually
        name: 'variants', // placeholder — we handle specs separately
    })

    const [specs, setSpecs] = useState<Array<{ key: string; value: string }>>(
        Object.entries(initialData?.specs ?? {}).map(([key, value]) => ({ key, value }))
    )

    const images = watch('images')
    const watchedName = watch('name')
    const watchedVariants = watch('variants')

    function toggleSection(key: string) {
        setExpandedSections(prev => {
            const next = new Set(prev)
            if (next.has(key)) next.delete(key)
            else next.add(key)
            return next
        })
    }

    function autoGenerateSlug() {
        const name = watchedName
        if (name) setValue('slug', slugify(name))
    }

    function removeImage(index: number) {
        const current = images ?? []
        setValue('images', current.filter((_, i) => i !== index))
    }

    function addSpec() {
        setSpecs(prev => [...prev, { key: '', value: '' }])
    }

    function removeSpecRow(index: number) {
        setSpecs(prev => prev.filter((_, i) => i !== index))
    }

    function updateSpec(index: number, field: 'key' | 'value', val: string) {
        setSpecs(prev => prev.map((s, i) => i === index ? { ...s, [field]: val } : s))
    }

    async function onSubmit(data: ProductCreateInput, continueEditing = false) {
  setSaving(true)
  try {
    // Build specs object from the specs rows state
    const specsObj = specs.reduce<Record<string, string>>((acc, s) => {
      if (s.key.trim()) acc[s.key.trim()] = s.value
      return acc
    }, {})

    const payload: Record<string, unknown> = {
      ...data,
      specs: Object.keys(specsObj).length > 0 ? specsObj : null,
    }

    // CRITICAL: only include variants in the payload if there are actual variants.
    // Sending variants: [] tells the API to delete all variants and recalculate
    // stock as 0. For products with no variants, omit the field entirely so the
    // stock field the user typed is used directly.
    if (data.variants && data.variants.length > 0) {
      payload.variants = data.variants
    } else {
      // No variants — delete the variants key so it's not sent
      delete payload.variants
    }

    const url    = productId ? `/api/admin/products/${productId}` : '/api/admin/products'
    const method = productId ? 'PATCH' : 'POST'

    const res  = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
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
      }
    }
  } catch {
    toast.error('Failed to save product')
  } finally {
    setSaving(false)
  }
}

    function SectionHeader({ title, sectionKey, description }: { title: string; sectionKey: string; description?: string }) {
        const isExpanded = expandedSections.has(sectionKey)
        return (
            <button
                type="button"
                onClick={() => toggleSection(sectionKey)}
                className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
            >
                <div>
                    <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
                    {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
                </div>
                {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
            </button>
        )
    }

    const variantTotalStock = watchedVariants?.reduce((s, v) => s + (v.stock ?? 0), 0) ?? 0

    return (
        <form onSubmit={handleSubmit(data => onSubmit(data))} className="space-y-4">
            {/* Basic Info */}
            <div className="bg-white border border-surface-border rounded overflow-hidden">
                <SectionHeader title="Basic Information" sectionKey="basic" />
                {expandedSections.has('basic') && (
                    <div className="p-4 border-t border-surface-border space-y-4">
                        <div>
                            <Label className="text-xs font-semibold text-gray-700 mb-1 block">
                                Product Name <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                {...register('name')}
                                placeholder="e.g. Dell XPS 15 Laptop"
                                className="border-surface-border text-sm"
                            />
                            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
                        </div>

                        <div>
                            <Label className="text-xs font-semibold text-gray-700 mb-1 block">
                                URL Slug <span className="text-red-500">*</span>
                            </Label>
                            <div className="flex gap-2">
                                <Input
                                    {...register('slug')}
                                    placeholder="dell-xps-15-laptop"
                                    className="border-surface-border text-sm font-mono"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={autoGenerateSlug}
                                    className="gap-1 text-xs whitespace-nowrap border-surface-border"
                                >
                                    <RefreshCw className="w-3.5 h-3.5" />
                                    Auto-generate
                                </Button>
                            </div>
                            {errors.slug && <p className="text-xs text-red-500 mt-1">{errors.slug.message}</p>}
                        </div>

                        <div>
                            <Label className="text-xs font-semibold text-gray-700 mb-1 block">
                                Description <span className="text-red-500">*</span>
                            </Label>
                            <Textarea
                                {...register('description')}
                                placeholder="Detailed product description..."
                                rows={5}
                                className="border-surface-border text-sm resize-y"
                            />
                            {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>}
                        </div>
                    </div>
                )}
            </div>

            {/* Category & Brand */}
            <div className="bg-white border border-surface-border rounded overflow-hidden">
                <SectionHeader title="Category & Brand" sectionKey="category" />
                {expandedSections.has('category') && (
                    <div className="p-4 border-t border-surface-border grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label className="text-xs font-semibold text-gray-700 mb-1 block">
                                Category <span className="text-red-500">*</span>
                            </Label>
                            {/* <Select
                value={watch('categoryId')}
                onValueChange={v => setValue('categoryId', v)}
              >
                <SelectTrigger className="border-surface-border text-sm">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                    
                  {categories.map(cat => (
                    <div key={cat.id}>
                      <SelectItem value={cat.id} className="font-semibold">
                        {cat.name}
                      </SelectItem>
                      {cat.children?.map(child => (
                        <SelectItem key={child.id} value={child.id} className="pl-6 text-gray-600">
                          └ {child.name}
                        </SelectItem>
                      ))}
                    </div>
                  ))}
                </SelectContent>
              </Select> */}
                            <Select
                                value={watch('categoryId') || undefined}
                                onValueChange={v => setValue('categoryId', v)}
                            >
                                <SelectTrigger className="border-surface-border text-sm">
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.length === 0 && (
                                        <SelectItem value="" disabled>No categories</SelectItem>
                                    )}
                                    {categories.map(cat => (
                                        <SelectItem key={cat.id} value={cat.id} className="font-semibold">
                                            {cat.name}
                                        </SelectItem>
                                    ))}
                                    {categories.flatMap(cat =>
                                        cat.children?.map(child => (
                                            <SelectItem key={child.id} value={child.id} className="pl-6 text-gray-600">
                                                └ {child.name}
                                            </SelectItem>
                                        )) || []
                                    )}
                                </SelectContent>
                            </Select>
                            {errors.categoryId && <p className="text-xs text-red-500 mt-1">{errors.categoryId.message}</p>}
                        </div>

                        <div>
                            <Label className="text-xs font-semibold text-gray-700 mb-1 block">Brand</Label>
                            {/* <Select
                                value={watch('brandId') ?? ''}
                                onValueChange={v => setValue('brandId', v || null)}
                            >
                                <SelectTrigger className="border-surface-border text-sm">
                                    <SelectValue placeholder="Select brand (optional)" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="">No brand</SelectItem>
                                    {brands.map(b => (
                                        <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select> */}
                            <Select
                                value={watch('brandId') ?? undefined}
                                onValueChange={v => setValue('brandId', v || null)}
                            >
                                <SelectTrigger className="border-surface-border text-sm">
                                    <SelectValue placeholder="Select brand (optional)" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">No brand</SelectItem> {/* use a non-empty string */}
                                    {brands.map(b => (
                                        <SelectItem key={b.id} value={b.id}>
                                            {b.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                )}
            </div>

            {/* Pricing */}
            <div className="bg-white border border-surface-border rounded overflow-hidden">
                <SectionHeader title="Pricing & Inventory" sectionKey="pricing" />
                {expandedSections.has('pricing') && (
                    <div className="p-4 border-t border-surface-border space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div>
                                <Label className="text-xs font-semibold text-gray-700 mb-1 block">
                                    Sale Price (PKR) <span className="text-red-500">*</span>
                                </Label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">Rs.</span>
                                    <Input
                                        {...register('price')}
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        placeholder="0.00"
                                        className="pl-9 border-surface-border text-sm"
                                    />
                                </div>
                                {errors.price && <p className="text-xs text-red-500 mt-1">{errors.price.message}</p>}
                            </div>

                            <div>
                                <Label className="text-xs font-semibold text-gray-700 mb-1 block">
                                    Original Price (PKR)
                                    <span className="text-[10px] text-gray-400 ml-1">optional, for strikethrough</span>
                                </Label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">Rs.</span>
                                    <Input
                                        {...register('comparePrice')}
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        placeholder="0.00"
                                        className="pl-9 border-surface-border text-sm"
                                    />
                                </div>
                                {errors.comparePrice && <p className="text-xs text-red-500 mt-1">{errors.comparePrice.message}</p>}
                            </div>

                            <div>
                                <Label className="text-xs font-semibold text-gray-700 mb-1 block">
                                    SKU <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    {...register('sku')}
                                    placeholder="TB-LAPTOP-001"
                                    className="border-surface-border text-sm font-mono"
                                />
                                {errors.sku && <p className="text-xs text-red-500 mt-1">{errors.sku.message}</p>}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <Label className="text-xs font-semibold text-gray-700 mb-1 block">
                                    Stock Quantity
                                    {variantFields.length > 0 && (
                                        <span className="text-[10px] text-amber-600 ml-2">
                                            Auto-calculated from variants: {variantTotalStock}
                                        </span>
                                    )}
                                </Label>
                                <Input
                                    {...register('stock')}
                                    type="number"
                                    min="0"
                                    placeholder="0"
                                    disabled={variantFields.length > 0}
                                    className="border-surface-border text-sm disabled:bg-gray-50 disabled:text-gray-400"
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-6">
                            <div className="flex items-center gap-2">
                                <Switch
                                    checked={watch('isFeatured')}
                                    onCheckedChange={v => setValue('isFeatured', v)}
                                    id="isFeatured"
                                />
                                <Label htmlFor="isFeatured" className="text-sm text-gray-700 cursor-pointer">
                                    Featured Product
                                    <span className="text-[10px] text-gray-400 ml-1">shown on homepage</span>
                                </Label>
                            </div>

                            <div className="flex items-center gap-2">
                                <Switch
                                    checked={watch('isActive')}
                                    onCheckedChange={v => setValue('isActive', v)}
                                    id="isActive"
                                />
                                <Label htmlFor="isActive" className="text-sm text-gray-700 cursor-pointer">
                                    Active
                                    <span className="text-[10px] text-gray-400 ml-1">visible in store</span>
                                </Label>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Images */}
            <div className="bg-white border border-surface-border rounded overflow-hidden">
                <SectionHeader title="Product Images" sectionKey="images" description="Upload up to 8 images. First image is the main image." />
                {expandedSections.has('images') && (
                    <div className="p-4 border-t border-surface-border space-y-3">
                        {/* Image preview grid */}
                        {images && images.length > 0 && (
                            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                                {images.map((img, i) => (
                                    <div key={i} className="relative group aspect-square border border-surface-border rounded overflow-hidden bg-surface-hover">
                                        <Image
                                            src={img}
                                            alt={`Product image ${i + 1}`}
                                            fill
                                            className="object-contain p-1"
                                        />
                                        {i === 0 && (
                                            <div className="absolute top-0 left-0 bg-brand text-white text-[9px] px-1 py-0.5 rounded-br">
                                                Main
                                            </div>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => removeImage(i)}
                                            className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full hidden group-hover:flex items-center justify-center"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {images && images.length === 0 && (
                            <div className="border-2 border-dashed border-surface-border rounded-lg p-8 text-center">
                                <ImageIcon className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                                <p className="text-sm text-gray-400">No images uploaded yet</p>
                            </div>
                        )}

                        {/* Upload button */}
                        {(!images || images.length < 8) && (
                            <div>
                                <UploadButton<OurFileRouter, 'productImages'>
                                    endpoint="productImages"
                                    onClientUploadComplete={res => {
                                        const newUrls = res.map(r => r.url)
                                        setValue('images', [...(images ?? []), ...newUrls])
                                        toast.success(`${newUrls.length} image(s) uploaded`)
                                    }}
                                    onUploadError={err => {
                                        toast.error(`Upload failed: ${err.message}`)
                                    }}
                                    appearance={{
                                        button: 'bg-brand hover:bg-brand-dark text-white text-xs px-4 py-2 rounded-sm',
                                        allowedContent: 'text-xs text-gray-400',
                                    }}
                                />
                                <p className="text-[11px] text-gray-400 mt-1">
                                    JPG, PNG, WebP up to 4MB each · Max {8 - (images?.length ?? 0)} more
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Specs */}
            <div className="bg-white border border-surface-border rounded overflow-hidden">
                <SectionHeader title="Specifications" sectionKey="specs" description="Key-value pairs shown in product detail page" />
                {expandedSections.has('specs') && (
                    <div className="p-4 border-t border-surface-border space-y-3">
                        {specs.length === 0 ? (
                            <p className="text-xs text-gray-400">No specifications added yet</p>
                        ) : (
                            <div className="space-y-2">
                                <div className="grid grid-cols-[1fr_1fr_32px] gap-2 text-[11px] font-semibold text-gray-500 uppercase tracking-wide px-1">
                                    <span>Spec Name</span>
                                    <span>Value</span>
                                    <span></span>
                                </div>
                                {specs.map((spec, i) => (
                                    <div key={i} className="grid grid-cols-[1fr_1fr_32px] gap-2 items-center">
                                        <Input
                                            value={spec.key}
                                            onChange={e => updateSpec(i, 'key', e.target.value)}
                                            placeholder="e.g. Processor"
                                            className="border-surface-border text-xs h-8"
                                        />
                                        <Input
                                            value={spec.value}
                                            onChange={e => updateSpec(i, 'value', e.target.value)}
                                            placeholder="e.g. Intel Core i7"
                                            className="border-surface-border text-xs h-8"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeSpecRow(i)}
                                            className="w-8 h-8 flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 rounded"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={addSpec}
                            className="gap-1 text-xs border-surface-border"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            Add Specification
                        </Button>
                    </div>
                )}
            </div>

            {/* Variants */}
            <div className="bg-white border border-surface-border rounded overflow-hidden">
                <SectionHeader
                    title="Product Variants"
                    sectionKey="variants"
                    description="Add variants like Color, RAM, Storage. Stock here syncs to product total stock automatically."
                />
                {expandedSections.has('variants') && (
                    <div className="p-4 border-t border-surface-border space-y-3">
                        {variantFields.length === 0 ? (
                            <div className="bg-brand-muted border border-brand/20 rounded p-3 text-xs text-brand flex items-start gap-2">
                                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                                <span>
                                    No variants added. Add variants if this product comes in different sizes, colors, or configurations.
                                    When variants are added, product stock is automatically calculated as the sum of variant stocks.
                                </span>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-xs min-w-[700px]">
                                    <thead>
                                        <tr className="bg-surface-page border-b border-surface-border">
                                            <th className="px-2 py-2 text-left font-bold text-gray-500 uppercase tracking-wide w-8"></th>
                                            <th className="px-2 py-2 text-left font-bold text-gray-500 uppercase tracking-wide">Name</th>
                                            <th className="px-2 py-2 text-left font-bold text-gray-500 uppercase tracking-wide">Value</th>
                                            <th className="px-2 py-2 text-left font-bold text-gray-500 uppercase tracking-wide">Price +/-</th>
                                            <th className="px-2 py-2 text-left font-bold text-gray-500 uppercase tracking-wide">Stock</th>
                                            <th className="px-2 py-2 text-left font-bold text-gray-500 uppercase tracking-wide">SKU</th>
                                            <th className="px-2 py-2 text-left font-bold text-gray-500 uppercase tracking-wide">Active</th>
                                            <th className="px-2 py-2 w-8"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-surface-border">
                                        {variantFields.map((field, i) => (
                                            <tr key={field.id} className="hover:bg-surface-hover">
                                                <td className="px-2 py-2">
                                                    <GripVertical className="w-4 h-4 text-gray-300 cursor-grab" />
                                                </td>
                                                <td className="px-2 py-2">
                                                    <Input
                                                        {...register(`variants.${i}.name`)}
                                                        placeholder="Color"
                                                        className="border-surface-border h-7 text-xs"
                                                    />
                                                </td>
                                                <td className="px-2 py-2">
                                                    <Input
                                                        {...register(`variants.${i}.value`)}
                                                        placeholder="Black"
                                                        className="border-surface-border h-7 text-xs"
                                                    />
                                                </td>
                                                <td className="px-2 py-2">
                                                    <div className="relative">
                                                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400">Rs.</span>
                                                        <Input
                                                            {...register(`variants.${i}.priceModifier`)}
                                                            type="number"
                                                            step="0.01"
                                                            placeholder="0"
                                                            className="pl-8 border-surface-border h-7 text-xs"
                                                        />
                                                    </div>
                                                </td>
                                                <td className="px-2 py-2">
                                                    <Input
                                                        {...register(`variants.${i}.stock`)}
                                                        type="number"
                                                        min="0"
                                                        placeholder="0"
                                                        className="border-surface-border h-7 text-xs"
                                                    />
                                                </td>
                                                <td className="px-2 py-2">
                                                    <Input
                                                        {...register(`variants.${i}.sku`)}
                                                        placeholder="TB-001-BLK"
                                                        className="border-surface-border h-7 text-xs font-mono"
                                                    />
                                                </td>
                                                <td className="px-2 py-2">
                                                    <Switch
                                                        checked={watch(`variants.${i}.isActive`)}
                                                        onCheckedChange={v => setValue(`variants.${i}.isActive`, v)}
                                                        className="scale-75"
                                                    />
                                                </td>
                                                <td className="px-2 py-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => removeVariant(i)}
                                                        className="w-6 h-6 flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 rounded"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    {variantFields.length > 0 && (
                                        <tfoot>
                                            <tr className="bg-brand-muted border-t border-surface-border">
                                                <td colSpan={4} className="px-2 py-1.5 text-xs font-semibold text-brand text-right">
                                                    Total Stock (auto-synced to product):
                                                </td>
                                                <td className="px-2 py-1.5 text-xs font-bold text-brand">
                                                    {variantTotalStock}
                                                </td>
                                                <td colSpan={3}></td>
                                            </tr>
                                        </tfoot>
                                    )}
                                </table>
                            </div>
                        )}

                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => appendVariant({ name: '', value: '', priceModifier: 0, stock: 0, sku: null, isActive: true })}
                            className="gap-1 text-xs border-surface-border"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            Add Variant
                        </Button>
                    </div>
                )}
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-3 pb-8">
                <Button
                    type="submit"
                    disabled={saving}
                    className="bg-brand hover:bg-brand-dark text-white font-semibold text-sm px-6 gap-2"
                >
                    <Save className="w-4 h-4" />
                    {saving ? 'Saving...' : (productId ? 'Update Product' : 'Create Product')}
                </Button>

                <Button
                    type="button"
                    variant="outline"
                    disabled={saving}
                    onClick={handleSubmit(data => onSubmit(data, true))}
                    className="text-sm border-surface-border text-brand hover:bg-brand-muted"
                >
                    Save & Continue Editing
                </Button>

                <Button
                    type="button"
                    variant="ghost"
                    onClick={() => router.push('/admin/products')}
                    className="text-sm text-gray-500"
                >
                    Cancel
                </Button>
            </div>
        </form>
    )
}