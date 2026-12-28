// src/store/cartStore.ts
'use client'

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { AppliedCoupon } from '@/types'
import { brand } from '@/config/brand'

export interface CartItemData {
  id: string
  productId: string
  variantId: string | null
  quantity: number
  priceSnapshot: number
  name: string
  image: string
  variantLabel: string | null
  slug: string
  stock: number
  currentPrice: number
}

interface CartStore {
  items: CartItemData[]
  appliedCoupon: AppliedCoupon | null
  giftNote: string

  addItem: (item: Omit<CartItemData, 'id'> & { id?: string }) => void
  removeItem: (productId: string, variantId?: string | null) => void
  updateQuantity: (productId: string, variantId: string | null, quantity: number) => void
  updateItemId: (productId: string, variantId: string | null, newId: string) => void
  clearCart: () => void
  setAppliedCoupon: (coupon: AppliedCoupon) => void
  removeAppliedCoupon: () => void
  setGiftNote: (note: string) => void

  itemCount: () => number
  subtotal: () => number
  discountAmount: () => number
  total: () => number
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      appliedCoupon: null,
      giftNote: '',

      addItem: (item) => {
        set((state) => {
          const existing = state.items.find(
            (i) =>
              i.productId === item.productId &&
              i.variantId === (item.variantId ?? null)
          )

          if (existing) {
            const newQty = Math.min(existing.quantity + item.quantity, item.stock)
            return {
              items: state.items.map((i) =>
                i.productId === item.productId &&
                i.variantId === (item.variantId ?? null)
                  ? { ...i, quantity: newQty }
                  : i
              ),
            }
          }

          const newItem: CartItemData = {
            ...item,
            id: item.id ?? `${item.productId}-${item.variantId ?? 'base'}-${Date.now()}`,
            variantId: item.variantId ?? null,
          }

          return { items: [...state.items, newItem] }
        })
      },

      removeItem: (productId, variantId) => {
        set((state) => ({
          items: state.items.filter(
            (i) =>
              !(i.productId === productId && i.variantId === (variantId ?? null))
          ),
        }))
      },

      updateQuantity: (productId, variantId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId, variantId)
          return
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.variantId === variantId
              ? { ...i, quantity: Math.min(quantity, i.stock) }
              : i
          ),
        }))
      },

      // Patches the id of an existing store item to the real DB id
      updateItemId: (productId, variantId, newId) => {
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.variantId === (variantId ?? null)
              ? { ...i, id: newId }
              : i
          ),
        }))
      },

      clearCart: () => set({ items: [], appliedCoupon: null, giftNote: '' }),
      setAppliedCoupon: (coupon) => set({ appliedCoupon: coupon }),
      removeAppliedCoupon: () => set({ appliedCoupon: null }),
      setGiftNote: (note) => set({ giftNote: note }),

      itemCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),

      subtotal: () =>
        get().items.reduce((sum, item) => sum + item.priceSnapshot * item.quantity, 0),

      discountAmount: () => {
        const coupon = get().appliedCoupon
        if (!coupon) return 0
        const subtotal = get().subtotal()
        if (coupon.discountType === 'PERCENTAGE') {
          return Math.min((subtotal * coupon.discountAmount) / 100, subtotal)
        }
        return Math.min(coupon.discountAmount, subtotal)
      },

      total: () => Math.max(0, get().subtotal() - get().discountAmount()),
    }),
    {
      name: brand.storageKeys.cart,
      storage: createJSONStorage(() => localStorage),
    }
  )
)