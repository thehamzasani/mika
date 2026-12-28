// src/lib/validations/product.ts
import { z } from 'zod'

export const productQuerySchema = z.object({
  category: z.string().optional(),
  brand: z.string().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  minRating: z.coerce.number().min(1).max(5).optional(),
  sort: z.enum(['featured', 'price_asc', 'price_desc', 'newest', 'top_rated', 'best_selling']).optional().default('featured'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  q: z.string().optional(),
  status: z.enum(['active', 'inactive', 'all']).optional().default('all'),
  inStock: z.coerce.boolean().optional(),
})

export const variantSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Variant name required'),
  value: z.string().min(1, 'Variant value required'),
  priceModifier: z.coerce.number().default(0),
  stock: z.coerce.number().int().min(0).default(0),
  sku: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
})

export const productCreateSchema = z.object({
  name: z.string().min(2, 'Product name must be at least 2 characters').max(200),
  slug: z.string().min(2).max(200).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens only'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  categoryId: z.string().min(1, 'Category is required'),
  brandId: z.string().optional().nullable(),
  price: z.coerce.number().min(0.01, 'Price must be greater than 0'),
  comparePrice: z.coerce.number().min(0).optional().nullable(),
  sku: z.string().min(1, 'SKU is required').max(100),
  stock: z.coerce.number().int().min(0).default(0),
  images: z.array(z.string().url()).default([]),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  specs: z.record(z.string(), z.string()).optional().nullable(),
  variants: z.array(variantSchema).default([]),
}).refine(data => {
  if (data.comparePrice && data.comparePrice <= data.price) {
    return false
  }
  return true
}, {
  message: 'Compare price must be greater than sale price',
  path: ['comparePrice'],
})

export const productUpdateSchema = productCreateSchema.innerType().partial()

export type ProductCreateInput = z.infer<typeof productCreateSchema>
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>
export type VariantInput = z.infer<typeof variantSchema>
export type ProductQueryInput = z.infer<typeof productQuerySchema>