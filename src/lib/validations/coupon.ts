// // src/lib/validations/coupon.ts
// import { z } from 'zod'

// export const couponValidateSchema = z.object({
//   code:       z.string().trim().min(1).max(50).toUpperCase(),
//   orderTotal: z.coerce.number().min(0),
// })

// export type CouponValidateInput = z.infer<typeof couponValidateSchema>

// // Admin schema — used in Task 13
// export const couponCreateSchema = z.object({
//   code:          z.string().trim().min(3).max(50).toUpperCase(),
//   type:          z.enum(['PERCENTAGE', 'FIXED']),
//   value:         z.coerce.number().min(0.01),
//   minOrderAmount:z.coerce.number().min(0).optional().nullable(),
//   maxDiscount:   z.coerce.number().min(0).optional().nullable(),
//   usageLimit:    z.coerce.number().int().min(1).optional().nullable(),
//   expiresAt:     z.string().datetime().optional().nullable(),
//   isActive:      z.boolean().default(true),
// })

// export type CouponCreateInput = z.infer<typeof couponCreateSchema>

// src/lib/validations/coupon.ts
import { z } from 'zod'

// ── Public (cart validation) ────────────────────────────────────────────────
export const couponValidateSchema = z.object({
  code:       z.string().min(1).max(50).transform((v) => v.trim().toUpperCase()),
  orderTotal: z.number().positive(),
})

// ── Admin ───────────────────────────────────────────────────────────────────
export const couponCreateSchema = z.object({
  code: z
    .string()
    .min(3, 'Code must be at least 3 characters')
    .max(50)
    .transform((v) => v.trim().toUpperCase()),
  type:           z.enum(['PERCENTAGE', 'FIXED']),
  value:          z.number().positive('Value must be positive'),
  minOrderAmount: z.number().positive().optional().nullable(),
  maxDiscount:    z.number().positive().optional().nullable(),
  usageLimit:     z.number().int().positive().optional().nullable(),
  expiresAt:      z.string().datetime().optional().nullable(),
  isActive:       z.boolean().default(true),
}).refine(
  (d) => !(d.type === 'PERCENTAGE' && d.value > 100),
  { message: 'Percentage discount cannot exceed 100%', path: ['value'] }
)

export const couponUpdateSchema = couponCreateSchema.innerType().partial()

export type CouponCreateInput = z.infer<typeof couponCreateSchema>
export type CouponUpdateInput = z.infer<typeof couponUpdateSchema>