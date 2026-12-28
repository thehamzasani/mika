// src/lib/validations/product.ts
import { z } from 'zod'

/**
 * Accept uploaded CDN URLs as well as local placeholder paths served from /public
 * (e.g. /images/demo/petal-frock-1.svg).
 */
export const imagePathSchema = z
  .string()
  .trim()
  .min(1, 'Image path is required')
  .refine(
    (value) => value.startsWith('/') || /^https?:\/\//i.test(value),
    'Use a valid image URL or a /images/... path'
  )

export const productQuerySchema = z.object({
  category: z.string().optional(),
  brand: z.string().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  minRating: z.coerce.number().min(1).max(5).optional(),
  sort: z
    .enum(['featured', 'price_asc', 'price_desc', 'newest', 'top_rated', 'best_selling'])
    .optional()
    .default('featured'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  q: z.string().optional(),
  status: z.enum(['active', 'inactive', 'all']).optional().default('all'),
  inStock: z.coerce.boolean().optional(),
})

export const productColorSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, 'Colour name is required').max(60),
  hex: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Use a 6-digit hex colour like #F4B6C2'),
  images: z.array(imagePathSchema).default([]),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
})

export const variantSchema = z
  .object({
    id: z.string().optional(),
    name: z.string().trim().optional(),
    value: z.string().trim().optional(),
    colorId: z.string().optional().nullable(),
    colorName: z.string().trim().optional().nullable(),
    sizeId: z.string().optional().nullable(),
    priceModifier: z.coerce.number().default(0),
    stock: z.coerce.number().int().min(0).default(0),
    sku: z.string().trim().optional().nullable(),
    isActive: z.boolean().default(true),
  })
  .refine(
    (variant) =>
      Boolean(variant.colorName && variant.sizeId) ||
      Boolean(variant.name && variant.value),
    { message: 'Each variant needs a colour and a size' }
  )

export const sizeChartRowSchema = z.object({
  sizeId: z.string().min(1, 'Size is required'),
  chest: z.coerce.number().min(0).optional().nullable(),
  length: z.coerce.number().min(0).optional().nullable(),
  unit: z.string().trim().min(1).max(10).default('in'),
})

export const productCreateSchema = z
  .object({
    name: z.string().min(2, 'Product name must be at least 2 characters').max(200),
    slug: z
      .string()
      .min(2)
      .max(200)
      .regex(
        /^[a-z0-9-]+$/,
        'Slug must be lowercase letters, numbers, and hyphens only'
      ),
    description: z.string().min(10, 'Description must be at least 10 characters'),
    fabric: z.string().trim().max(200).optional().nullable(),
    careInstructions: z.string().trim().max(3000).optional().nullable(),
    categoryId: z.string().min(1, 'Category is required'),
    brandId: z.string().optional().nullable(),
    price: z.coerce.number().min(0.01, 'Price must be greater than 0'),
    comparePrice: z.coerce.number().min(0).optional().nullable(),
    sku: z.string().min(1, 'SKU is required').max(100),
    stock: z.coerce.number().int().min(0).default(0),
    images: z.array(imagePathSchema).default([]),
    isFeatured: z.boolean().default(false),
    isActive: z.boolean().default(true),
    specs: z.record(z.string(), z.string()).optional().nullable(),
    variants: z.array(variantSchema).default([]),
    colors: z.array(productColorSchema).default([]),
    sizeChart: z.array(sizeChartRowSchema).default([]),
    occasionIds: z.array(z.string()).default([]),
  })
  .refine(
    (data) => {
      if (data.comparePrice && data.comparePrice <= data.price) {
        return false
      }
      return true
    },
    {
      message: 'Compare price must be greater than sale price',
      path: ['comparePrice'],
    }
  )

export const productUpdateSchema = productCreateSchema.innerType().partial()
export const productUpdateSchemaWithCompare = productUpdateSchema.refine(
  (data) => {
    if (
      data.comparePrice !== undefined &&
      data.comparePrice !== null &&
      data.price !== undefined &&
      data.comparePrice <= data.price
    ) {
      return false
    }
    return true
  },
  {
    message: 'Compare price must be greater than sale price',
    path: ['comparePrice'],
  }
)

export type ProductCreateInput = z.infer<typeof productCreateSchema>
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>
export type VariantInput = z.infer<typeof variantSchema>
export type ProductColorInput = z.infer<typeof productColorSchema>
export type SizeChartRowInput = z.infer<typeof sizeChartRowSchema>
export type ProductQueryInput = z.infer<typeof productQuerySchema>
