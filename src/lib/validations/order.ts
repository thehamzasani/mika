// // src/lib/validations/order.ts
// import { z } from 'zod'

const phoneRegex = /^03[0-9]{9}$/

// export const addressSchema = z.object({
//   label:      z.string().min(1).max(50).default('Home'),
//   fullName:   z.string().min(2).max(100),
//   phone:      z.string().regex(phoneRegex, 'Phone must be in format 03XXXXXXXXX'),
//   street:     z.string().min(5).max(200),
//   city:       z.string().min(2).max(100),
//   province:   z.enum(['Punjab', 'Sindh', 'KPK', 'Balochistan', 'ICT', 'AJK', 'GB']),
//   postalCode: z.string().max(10).optional().nullable(),
//   country:    z.string().default('Pakistan'),
// })

// export type AddressFormData = z.infer<typeof addressSchema>

// export const checkoutSchema = z.object({
//   // Step 1 — Address
//   shippingAddress: addressSchema,

//   // Step 2 — Shipping (only one option, just confirm)
//   shippingFee:   z.number().min(0),
//   isFreeDelivery: z.boolean(),

//   // Step 3 — Payment
//   paymentMethod: z.enum(['COD', 'JAZZCASH', 'EASYPAISA', 'HBL_TRANSFER']),
//   jazzCashPhone:     z.string().optional(),
//   easypaisaPhone:    z.string().optional(),
//   paymentProofImage: z.string().optional(),

//   // Optional coupon
//   couponCode:    z.string().optional(),
//   couponDiscount: z.number().min(0).default(0),
// })

// export type CheckoutFormData = z.infer<typeof checkoutSchema>

// // Admin order update
// export const orderUpdateSchema = z.object({
//   status:         z.enum(['PENDING','CONFIRMED','PROCESSING','SHIPPED','DELIVERED','CANCELLED','REFUNDED']).optional(),
//   trackingNumber: z.string().max(100).optional(),
//   notes:          z.string().max(500).optional(),
//   paymentStatus:  z.enum(['PENDING','PAID','FAILED','REFUNDED']).optional(),
//   adminNote:      z.string().max(500).optional(),
// })

// export type OrderUpdateInput = z.infer<typeof orderUpdateSchema>

// // Order create (from checkout)
// export const orderCreateSchema = z.object({
//   shippingAddress: addressSchema,
//   paymentMethod:   z.enum(['COD', 'JAZZCASH', 'EASYPAISA', 'HBL_TRANSFER']),
//   couponCode:      z.string().optional(),
//   province:        z.string().min(1),
//   jazzCashPhone:   z.string().optional(),
//   easypaisaPhone:  z.string().optional(),
//   paymentProofImage: z.string().optional(),
//   // Guest checkout fields
//   guestEmail: z.string().email().optional(),
//   guestPhone: z.string().regex(phoneRegex).optional(),
// })

// export type OrderCreateInput = z.infer<typeof orderCreateSchema>









// src/lib/validations/order.ts
import { z } from 'zod'

export const orderUpdateSchema = z.object({
  status: z
    .enum(['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'])
    .optional(),
  trackingNumber: z.string().max(100).optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
  paymentStatus: z.enum(['PENDING', 'PAID', 'FAILED', 'REFUNDED']).optional(),
  adminNote: z.string().max(500).optional(), // added to OrderStatusHistory
})

export type OrderUpdateInput = z.infer<typeof orderUpdateSchema>

// ── Address schema (used in checkout) ─────────────────────────────────────────
export const addressSchema = z.object({
  label:      z.string().min(1).max(50),
  fullName:   z.string().min(2).max(100),
  phone:      z.string().regex(/^03\d{9}$/, 'Enter a valid Pakistani mobile number (03XXXXXXXXX)'),
  street:     z.string().min(5).max(200),
  city:       z.string().min(2).max(100),
  province:   z.enum(['Punjab', 'Sindh', 'KPK', 'Balochistan', 'ICT', 'AJK', 'GB']),
  postalCode: z.string().max(10).optional().nullable(),
  country:    z.string().default('Pakistan'),
})

export type AddressFormData = z.infer<typeof addressSchema>

export const checkoutSchema = z.object({
  shippingAddress: addressSchema,
  paymentMethod:   z.enum(['COD', 'JAZZCASH', 'EASYPAISA', 'HBL_TRANSFER']),
  couponCode:      z.string().optional(),
  notes:           z.string().max(500).optional(),
  // JazzCash / Easypaisa mobile
  mobileNumber:    z.string().regex(/^03\d{9}$/).optional(),
  // HBL proof image URL (from Uploadthing)
  paymentProofImage: z.string().url().optional(),
  // Guest checkout
  guestEmail:   z.string().email().optional(),
  guestPhone:   z.string().regex(/^03\d{9}$/).optional(),
})

export const orderCreateSchema = z.object({
  shippingAddress: addressSchema,
  paymentMethod:   z.enum(['COD', 'JAZZCASH', 'EASYPAISA', 'HBL_TRANSFER']),
  couponCode:      z.string().optional(),
  province:        z.string().min(1),
  jazzCashPhone:   z.string().optional(),
  easypaisaPhone:  z.string().optional(),
  paymentProofImage: z.string().optional(),
  notes: z.string().max(500).optional(),
  // Guest checkout fields
  guestEmail: z.string().email().optional(),
  guestPhone: z.string().regex(phoneRegex).optional(),
})

export type OrderCreateInput = z.infer<typeof orderCreateSchema>

export type CheckoutInput = z.infer<typeof checkoutSchema>