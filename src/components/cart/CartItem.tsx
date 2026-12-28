// src/components/cart/CartItem.tsx
'use client'

import { useState } from 'react'
import Image from 'next/image'
import { X, AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import { useCartStore } from '@/store/cartStore'
import { useCurrencyStore } from '@/store/currencyStore'
import { getProductImage, formatPrice } from '@/lib/utils'
import { PKR_CURRENCY } from '@/lib/constants'
import type { CartItemData } from '@/store/cartStore'

interface CartItemProps {
  item: CartItemData
}

export function CartItem({ item }: CartItemProps) {
  const [isUpdating, setIsUpdating] = useState(false)
  const updateQuantity = useCartStore((s) => s.updateQuantity)
  const removeItem     = useCartStore((s) => s.removeItem)
  const selected       = useCurrencyStore((s) => s.selected)

  const lineTotal    = item.priceSnapshot * item.quantity
  const priceChanged = Math.abs(item.currentPrice - item.priceSnapshot) > 0.01

  // Get the real DB id by querying the server
  async function getRealCartItemId(): Promise<string | null> {
    try {
      const res = await fetch('/api/cart')
      const data = await res.json()
      if (!data.success) return null

      const serverItem = (data.data.items ?? []).find(
        (i: { productId: string; variantId: string | null; id: string }) =>
          i.productId === item.productId &&
          i.variantId === (item.variantId ?? null)
      )
      return serverItem?.id ?? null
    } catch {
      return null
    }
  }

  async function handleQuantityChange(newQty: number) {
    if (newQty < 1) {
      handleRemove()
      return
    }
    if (newQty > item.stock) return

    setIsUpdating(true)
    try {
      const realId = await getRealCartItemId()
      if (!realId) {
        toast.error('Could not update item')
        return
      }

      const res = await fetch('/api/cart', {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ cartItemId: realId, quantity: newQty }),
      })
      if (res.ok) {
        updateQuantity(item.productId, item.variantId, newQty)
      } else {
        toast.error('Failed to update quantity')
      }
    } catch {
      toast.error('Failed to update quantity')
    } finally {
      setIsUpdating(false)
    }
  }

  async function handleRemove() {
    setIsUpdating(true)
    try {
      const realId = await getRealCartItemId()
      if (!realId) {
        // Item not in DB — just remove from local store
        removeItem(item.productId, item.variantId)
        toast.success('Removed from cart')
        return
      }

      const res = await fetch(`/api/cart?cartItemId=${realId}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        removeItem(item.productId, item.variantId)
        toast.success('Removed from cart')
      } else {
        toast.error('Failed to remove item')
      }
    } catch {
      toast.error('Failed to remove item')
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <div className={`flex gap-2.5 py-3 border-b border-gray-50 relative ${isUpdating ? 'opacity-60' : ''}`}>
      {/* Product image */}
      <div className="w-14 h-14 flex-shrink-0 border border-surface-border rounded-sm bg-white overflow-hidden">
        <Image
          src={getProductImage(item.image ? [item.image] : [])}
          alt={item.name}
          width={56}
          height={56}
          className="object-contain w-full h-full p-1"
        />
      </div>

      {/* Item info */}
      <div className="flex-1 min-w-0 pr-5">
        <p className="text-xs font-semibold text-gray-900 leading-snug line-clamp-2">
          {item.name}
        </p>

        {item.variantLabel && (
          <p className="text-[10px] text-gray-400 mt-0.5">{item.variantLabel}</p>
        )}

        {priceChanged && (
          <div className="flex items-center gap-1 mt-1 text-[10px] text-amber-600">
            <AlertTriangle className="w-3 h-3 flex-shrink-0" />
            <span>
              Price updated — was {formatPrice(item.priceSnapshot, PKR_CURRENCY)}, now{' '}
              {formatPrice(item.currentPrice, PKR_CURRENCY)}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between mt-1.5">
          {/* Quantity stepper */}
          <div className="flex items-center border border-surface-border rounded-sm overflow-hidden">
            <button
              onClick={() => handleQuantityChange(item.quantity - 1)}
              disabled={isUpdating || item.quantity <= 1}
              className="w-6 h-6 flex items-center justify-center text-gray-500 hover:bg-brand-muted hover:text-brand transition-colors disabled:opacity-40 disabled:cursor-not-allowed text-sm border-r border-surface-border"
            >
              −
            </button>
            <span className="w-7 h-6 flex items-center justify-center text-xs font-semibold text-gray-900">
              {item.quantity}
            </span>
            <button
              onClick={() => handleQuantityChange(item.quantity + 1)}
              disabled={isUpdating || item.quantity >= item.stock}
              className="w-6 h-6 flex items-center justify-center text-gray-500 hover:bg-brand-muted hover:text-brand transition-colors disabled:opacity-40 disabled:cursor-not-allowed text-sm border-l border-surface-border"
            >
              +
            </button>
          </div>

          {/* Price */}
          <div className="text-right">
            <p className="text-xs font-bold text-brand">
              {formatPrice(lineTotal, selected)}
            </p>
            {selected.code !== 'PKR' && (
              <p className="text-[9px] text-gray-400">
                {formatPrice(lineTotal, PKR_CURRENCY)}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Remove button */}
      <button
        onClick={handleRemove}
        disabled={isUpdating}
        className="absolute top-3 right-0 p-1 text-gray-400 hover:text-red-500 transition-colors disabled:opacity-40"
        aria-label="Remove from cart"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}