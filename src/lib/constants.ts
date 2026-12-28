// src/lib/constants.ts
import type { Currency } from '@/types'

// ─── Pakistani Provinces ──────────────────────────────────────────────────────

export const PAKISTAN_PROVINCES = [
  {
    value: 'Punjab' as const,
    label: 'Punjab',
    cities: 'Lahore, Faisalabad, Rawalpindi, Gujranwala, Multan, Sialkot...',
  },
  {
    value: 'Sindh' as const,
    label: 'Sindh',
    cities: 'Karachi, Hyderabad, Sukkur, Larkana, Nawabshah...',
  },
  {
    value: 'KPK' as const,
    label: 'Khyber Pakhtunkhwa',
    cities: 'Peshawar, Swat, Abbottabad, Mardan, Mingora...',
  },
  {
    value: 'Balochistan' as const,
    label: 'Balochistan',
    cities: 'Quetta, Gwadar, Turbat, Khuzdar, Chaman...',
  },
  {
    value: 'ICT' as const,
    label: 'Islamabad (ICT)',
    cities: 'Islamabad',
  },
  {
    value: 'AJK' as const,
    label: 'Azad Jammu & Kashmir',
    cities: 'Muzaffarabad, Mirpur, Rawalakot, Bagh...',
  },
  {
    value: 'GB' as const,
    label: 'Gilgit-Baltistan',
    cities: 'Gilgit, Skardu, Hunza, Ghanche, Ghizer...',
  },
] as const

export type ProvinceValue = (typeof PAKISTAN_PROVINCES)[number]['value']

// ─── Currencies ───────────────────────────────────────────────────────────────

export const PKR_CURRENCY: Currency = {
  code: 'PKR',
  symbol: 'Rs.',
  flag: '🇵🇰',
  name: 'Pakistani Rupee',
  rate: 1,
}

export const CURRENCIES: Currency[] = [
  PKR_CURRENCY,
  { code: 'USD', symbol: '$',    flag: '🇺🇸', name: 'US Dollar',     rate: 0.003597 },
  { code: 'AED', symbol: 'AED ', flag: '🇦🇪', name: 'UAE Dirham',    rate: 0.013215 },
  { code: 'GBP', symbol: '£',    flag: '🇬🇧', name: 'British Pound', rate: 0.002831 },
]

// ─── Order Statuses ───────────────────────────────────────────────────────────

export const ORDER_STATUSES = {
  PENDING: {
    label: 'Pending',
    color: 'text-yellow-800',
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    badgeClass: 'bg-yellow-50 text-yellow-800 border border-yellow-200',
  },
  CONFIRMED: {
    label: 'Confirmed',
    color: 'text-blue-800',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    badgeClass: 'bg-blue-50 text-blue-800 border border-blue-200',
  },
  PROCESSING: {
    label: 'Processing',
    color: 'text-purple-800',
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    badgeClass: 'bg-purple-50 text-purple-800 border border-purple-200',
  },
  SHIPPED: {
    label: 'Shipped',
    color: 'text-indigo-800',
    bg: 'bg-indigo-50',
    border: 'border-indigo-200',
    badgeClass: 'bg-indigo-50 text-indigo-800 border border-indigo-200',
  },
  DELIVERED: {
    label: 'Delivered',
    color: 'text-green-800',
    bg: 'bg-green-50',
    border: 'border-green-200',
    badgeClass: 'bg-green-50 text-green-800 border border-green-200',
  },
  CANCELLED: {
    label: 'Cancelled',
    color: 'text-red-800',
    bg: 'bg-red-50',
    border: 'border-red-200',
    badgeClass: 'bg-red-50 text-red-800 border border-red-200',
  },
  REFUNDED: {
    label: 'Refunded',
    color: 'text-gray-800',
    bg: 'bg-gray-50',
    border: 'border-gray-200',
    badgeClass: 'bg-gray-50 text-gray-800 border border-gray-200',
  },
} as const

export type OrderStatusKey = keyof typeof ORDER_STATUSES

// ─── Payment Methods ──────────────────────────────────────────────────────────

export const PAYMENT_METHODS = {
  COD: {
    label: 'Cash on Delivery',
    shortLabel: 'COD',
    badgeClass: 'bg-green-50 text-green-800 border border-green-200',
    icon: '💵',
  },
  JAZZCASH: {
    label: 'JazzCash',
    shortLabel: 'JazzCash',
    badgeClass: 'bg-red-50 text-red-800 border border-red-200',
    icon: '📱',
  },
  EASYPAISA: {
    label: 'Easypaisa',
    shortLabel: 'Easypaisa',
    badgeClass: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
    icon: '📲',
  },
  HBL_TRANSFER: {
    label: 'HBL Bank Transfer',
    shortLabel: 'Bank Transfer',
    badgeClass: 'bg-blue-50 text-blue-800 border border-blue-200',
    icon: '🏦',
  },
} as const

export type PaymentMethodKey = keyof typeof PAYMENT_METHODS

// ─── Payment Statuses ─────────────────────────────────────────────────────────

export const PAYMENT_STATUSES = {
  PENDING: {
    label: 'Pending',
    badgeClass: 'bg-yellow-50 text-yellow-800 border border-yellow-200',
  },
  PAID: {
    label: 'Paid',
    badgeClass: 'bg-green-50 text-green-800 border border-green-200',
  },
  FAILED: {
    label: 'Failed',
    badgeClass: 'bg-red-50 text-red-800 border border-red-200',
  },
  REFUNDED: {
    label: 'Refunded',
    badgeClass: 'bg-gray-50 text-gray-800 border border-gray-200',
  },
} as const

// ─── App constants ────────────────────────────────────────────────────────────

export const MAX_CART_ITEMS = 99
export const MAX_PRODUCT_IMAGES = 8
export const MAX_CART_QUANTITY_PER_ITEM = 50
export const FREE_DELIVERY_DEFAULT_THRESHOLD = 5000
export const LOW_STOCK_DEFAULT_THRESHOLD = 5

export const SITE_NAME = 'TechBazaar PK'
export const SITE_TAGLINE = 'Pakistan\'s Trusted Computer Store'
export const SUPPORT_EMAIL = 'support@techbazaar.pk'
export const SUPPORT_WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '923001234567'