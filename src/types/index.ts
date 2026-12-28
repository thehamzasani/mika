// src/types/index.ts
import type {
  Product,
  ProductVariant,
  Category,
  Brand,
  Review,
  Order,
  OrderItem,
  OrderStatusHistory,
  User,
  Cart,
  CartItem,
  Coupon,
  Wishlist,
  Address,
} from '@prisma/client'

// ─── API Response wrapper ─────────────────────────────────────────────────────

export type ApiResponse<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string }

// ─── Province & Currency ──────────────────────────────────────────────────────

export const PROVINCE_VALUES = [
  'Punjab',
  'Sindh',
  'KPK',
  'Balochistan',
  'ICT',
  'AJK',
  'GB',
] as const

export type Province = (typeof PROVINCE_VALUES)[number]

export interface Currency {
  code: 'PKR' | 'USD' | 'AED' | 'GBP'
  symbol: string
  flag: string
  name: string
  rate: number // 1 PKR = X of this currency (PKR rate = 1)
}

// ─── Shipping Address ─────────────────────────────────────────────────────────

export interface ShippingAddress {
  fullName: string
  phone: string
  street: string
  city: string
  province: Province
  postalCode: string | null
  country: string // always "Pakistan"
  label?: string // "Home", "Office", etc.
}

// ─── Product types ────────────────────────────────────────────────────────────

export interface ProductCardColor {
  name: string
  hex: string
}

export interface ProductCardData {
  id: string
  name: string
  slug: string
  price: number
  comparePrice: number | null
  images: string[]
  stock: number
  sold: number
  isFeatured: boolean
  createdAt: Date
  brand: { name: string } | null
  category: { name: string; slug: string }
  avgRating: number
  reviewCount: number
  /** Per-colour swatches for the product card */
  colors?: ProductCardColor[]
  /** Available size labels, ordered smallest to largest */
  sizes?: string[]
  /** True when the product is sold as colour × size variants */
  hasVariants?: boolean
}

export interface StorefrontColor {
  id: string
  name: string
  hex: string
  images: string[]
  sortOrder: number
}

export interface StorefrontSize {
  id: string
  label: string
  ageGroup: string
  sortOrder: number
}

export interface StorefrontVariant {
  id: string
  colorId: string | null
  sizeId: string | null
  name: string
  value: string
  priceModifier: number
  stock: number
  sku: string | null
}

export interface StorefrontSizeChartRow {
  id: string
  sizeId: string
  label: string
  sortOrder: number
  chest: number | null
  length: number | null
  unit: string
}

export interface ProductDetailData {
  id: string
  name: string
  slug: string
  description: string
  fabric: string | null
  careInstructions: string | null
  sku: string
  price: number
  comparePrice: number | null
  stock: number
  images: string[]
  avgRating: number
  reviewCount: number
  category: {
    id: string
    name: string
    slug: string
    parent: { id: string; name: string; slug: string } | null
  }
  colors: StorefrontColor[]
  sizes: StorefrontSize[]
  variants: StorefrontVariant[]
  sizeChart: StorefrontSizeChartRow[]
  occasions: { id: string; name: string; slug: string }[]
}

export type ProductWithRelations = Product & {
  category: Category
  brand: Brand | null
  variants: ProductVariant[]
  reviews: (Review & { user: Pick<User, 'id' | 'name' | 'image'> })[]
  _count: { reviews: number }
  avgRating: number
}

export type ProductVariantWithProduct = ProductVariant & {
  product: Product
}

// ─── Cart types ───────────────────────────────────────────────────────────────

export interface CartItemData {
  id: string
  productId: string
  variantId: string | null
  quantity: number
  priceSnapshot: number
  name: string
  image: string
  variantLabel: string | null // e.g. "Color: Black / RAM: 16GB"
  slug: string
  stock: number // current available stock for qty validation
  currentPrice: number // current live price (may differ from snapshot)
}

export type CartItemWithProduct = CartItem & {
  product: Product
  variant: ProductVariant | null
}

// ─── Order types ──────────────────────────────────────────────────────────────

export type OrderWithItems = Order & {
  items: (OrderItem & {
    product: Pick<Product, 'id' | 'name' | 'slug' | 'images'>
    variant: ProductVariant | null
  })[]
  statusHistory: OrderStatusHistory[]
  user: Pick<User, 'id' | 'name' | 'email' | 'phone'> | null
}

export type OrderListItem = Pick<
  Order,
  | 'id'
  | 'orderNumber'
  | 'status'
  | 'paymentMethod'
  | 'paymentStatus'
  | 'total'
  | 'createdAt'
> & {
  _count: { items: number }
}

// ─── Delivery types ───────────────────────────────────────────────────────────

export interface DeliveryCalculation {
  fee: number
  isFree: boolean
  label: string
  daysMin: number
  daysMax: number
  estimatedDelivery: string
  codAvailable: boolean
  codNote: string | null
  codMaxAmount: number | null
}

// ─── Stock status ─────────────────────────────────────────────────────────────

export interface StockStatus {
  label: string
  color: string
  badge: boolean
}

// ─── Coupon types ─────────────────────────────────────────────────────────────

export interface AppliedCoupon {
  code: string
  discountType: 'PERCENTAGE' | 'FIXED'
  discountAmount: number
  message: string
}

// ─── Pagination ───────────────────────────────────────────────────────────────

export interface PaginationMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface PaginatedResponse<T> {
  items: T[]
  meta: PaginationMeta
}

// ─── Admin types ──────────────────────────────────────────────────────────────

export interface AdminStats {
  todayRevenue: number
  weekRevenue: number
  monthRevenue: number
  todayOrders: number
  weekOrders: number
  pendingOrders: number
  totalProducts: number
  totalCustomers: number
  ordersByStatus: { status: string; count: number; revenue: number }[]
  revenueByDay: { date: string; revenue: number; orders: number }[]
  topProducts: { id: string; name: string; sold: number; revenue: number; image: string }[]
  recentOrders: {
    id: string
    orderNumber: string
    customerName: string
    total: number
    status: string
    createdAt: Date
  }[]
}

// ─── Notice types ─────────────────────────────────────────────────────────────

export type NoticeType = 'INFO' | 'WARNING' | 'SUCCESS' | 'URGENT'

export interface CheckoutNoticeData {
  id: string
  type: NoticeType
  title: string
  message: string
  isDismissible: boolean
  sortOrder: number
}

// ─── Re-exports from Prisma for convenience ───────────────────────────────────

export type {
  Product,
  ProductVariant,
  Category,
  Brand,
  Review,
  Order,
  OrderItem,
  OrderStatusHistory,
  User,
  Cart,
  CartItem,
  Coupon,
  Wishlist,
  Address,
}