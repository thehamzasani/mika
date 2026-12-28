// src/lib/utils.ts
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { Currency, StockStatus } from '@/types'
import type { PrismaClient } from '@prisma/client'
import { brand } from '@/config/brand'

// ─── Tailwind class merger ────────────────────────────────────────────────────

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ─── Price formatting ─────────────────────────────────────────────────────────

export function formatPrice(pkrAmount: number | string, currency?: Currency): string {
  const amount = typeof pkrAmount === 'string' ? parseFloat(pkrAmount) : pkrAmount

  if (!currency || currency.code === 'PKR') {
    return `Rs. ${Math.round(amount).toLocaleString('en-PK')}`
  }

  const converted = amount * currency.rate

  if (currency.code === 'USD' || currency.code === 'GBP') {
    return `${currency.symbol}${converted.toFixed(2)}`
  }

  if (currency.code === 'AED') {
    return `${currency.symbol}${converted.toFixed(2)}`
  }

  return `${currency.symbol}${converted.toFixed(2)}`
}

// ─── Delivery fee formatting ──────────────────────────────────────────────────

export function formatDeliveryFee(fee: number, isFree: boolean, currency?: Currency): string {
  if (isFree) return 'FREE'
  if (fee === 0) return 'FREE'
  return formatPrice(fee, currency)
}

// ─── Slug generation ─────────────────────────────────────────────────────────

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, '-')       // spaces and underscores → hyphen
    .replace(/[^\w-]+/g, '')        // remove non-word chars except hyphen
    .replace(/--+/g, '-')           // collapse multiple hyphens
    .replace(/^-+|-+$/g, '')        // trim leading/trailing hyphens
}

// ─── Order number generation ──────────────────────────────────────────────────
// Format: <brand.orderPrefix>YYYYMMDD-XXXX (e.g. MK-20240415-A3K9)
// Retries up to 5 times on collision

export async function generateUniqueOrderNumber(
  db: Pick<PrismaClient, 'order'>
): Promise<string> {
  const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no ambiguous chars (0,O,1,I)
  const MAX_RETRIES = 5

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    const date = new Date()
    const datePart = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
    const randomPart = Array.from({ length: 4 }, () =>
      CHARS[Math.floor(Math.random() * CHARS.length)]
    ).join('')

    const orderNumber = `${brand.orderPrefix}${datePart}-${randomPart}`

    const existing = await db.order.findUnique({
      where: { orderNumber },
      select: { id: true },
    })

    if (!existing) {
      return orderNumber
    }
  }

  // Fallback: timestamp-based (virtually collision-proof)
  return `${brand.orderPrefix}${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
}

// ─── Safe image access ────────────────────────────────────────────────────────

const PLACEHOLDER_IMAGE = '/images/placeholder.svg'

export function getProductImage(images: string[] | null | undefined): string {
  if (!images || !Array.isArray(images) || images.length === 0) {
    return PLACEHOLDER_IMAGE
  }
  const first = images[0]
  if (!first || typeof first !== 'string' || first.trim() === '') {
    return PLACEHOLDER_IMAGE
  }
  return first
}

// ─── Stock status ─────────────────────────────────────────────────────────────

export function getStockStatus(stock: number): StockStatus {
  if (stock === 0) {
    return { label: 'Out of Stock', color: 'text-red-500', badge: true }
  }
  if (stock <= 3) {
    return { label: `Only ${stock} left!`, color: 'text-red-500', badge: true }
  }
  if (stock <= 10) {
    return { label: `Only ${stock} left`, color: 'text-amber-600', badge: false }
  }
  return { label: 'In Stock', color: 'text-green-600', badge: false }
}

// ─── String truncation ────────────────────────────────────────────────────────

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str
  return `${str.slice(0, maxLength - 3)}...`
}

// ─── Date formatting ──────────────────────────────────────────────────────────

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// ─── Percentage calculation ───────────────────────────────────────────────────

export function calculateDiscountPercent(
  price: number,
  comparePrice: number
): number {
  if (comparePrice <= 0 || comparePrice <= price) return 0
  return Math.round(((comparePrice - price) / comparePrice) * 100)
}

// ─── Initials (for avatar fallback) ──────────────────────────────────────────

export function getInitials(name: string | null | undefined): string {
  if (!name) return '?'
  return name
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('')
}

// src/lib/utils.ts — add near the top
export const PKR_CURRENCY = { code: 'PKR' as const, symbol: 'Rs.', rate: 1, flag: '🇵🇰', name: 'Pakistani Rupee' }