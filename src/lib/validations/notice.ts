// src/lib/validations/notice.ts
import { z } from 'zod'

// export const noticeSchema = z
//   .object({
//     type:          z.enum(['INFO', 'WARNING', 'SUCCESS', 'URGENT']),
//     title:         z.string().min(3, 'Title must be at least 3 characters').max(80),
//     message:       z.string().min(10, 'Message must be at least 10 characters').max(500),
//     isDismissible: z.boolean().default(true),
//     isActive:      z.boolean().default(true),
//     sortOrder:     z.number().int().default(0),
//     showFrom:      z.string().datetime().optional().nullable(),
//     expiresAt:     z.string().datetime().optional().nullable(),
//   })
//   .refine(
//     (data) => {
//       if (data.showFrom && data.expiresAt) {
//         return new Date(data.showFrom) < new Date(data.expiresAt)
//       }
//       return true
//     },
//     { message: 'Show From must be before Expires On', path: ['showFrom'] }
//   )
//   .refine(
//     (data) => {
//       if (data.expiresAt) {
//         return new Date(data.expiresAt) > new Date()
//       }
//       return true
//     },
//     { message: 'Expiry date must be in the future', path: ['expiresAt'] }
//   )



export const baseNoticeSchema = z.object({
  type:          z.enum(['INFO', 'WARNING', 'SUCCESS', 'URGENT']),
  title:         z.string().min(3).max(80),
  message:       z.string().min(10).max(500),
  isDismissible: z.boolean().default(true),
  isActive:      z.boolean().default(true),
  sortOrder:     z.number().int().default(0),
  showFrom:      z.string().datetime().optional().nullable(),
  expiresAt:     z.string().datetime().optional().nullable(),
})
export const noticeSchema = baseNoticeSchema
  .refine((data) => {
    if (data.showFrom && data.expiresAt) {
      return new Date(data.showFrom) < new Date(data.expiresAt)
    }
    return true
  }, { message: 'Show From must be before Expires On', path: ['showFrom'] })
  .refine((data) => {
    if (data.expiresAt) {
      return new Date(data.expiresAt) > new Date()
    }
    return true
  }, { message: 'Expiry date must be in the future', path: ['expiresAt'] })

export type NoticeInput = z.infer<typeof noticeSchema>