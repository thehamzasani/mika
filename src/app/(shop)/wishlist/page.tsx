// src/app/(shop)/wishlist/page.tsx
'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { Heart, ShoppingCart } from 'lucide-react'
import { toast } from 'sonner'
import { useWishlist } from '@/hooks/useWishlist'
import { useCartStore } from '@/store/cartStore'
import { ProductCard } from '@/components/product/ProductCard'
import { getProductImage } from '@/lib/utils'

export default function WishlistPage() {
  const { items, count, isLoading } = useWishlist()
  const addItem = useCartStore((s) => s.addItem)
  const updateItemId = useCartStore((s) => s.updateItemId)

  async function handleAddAllToCart() {
    const inStockItems = items.filter((w) => w.product.stock > 0)
    if (inStockItems.length === 0) {
      toast.error('No in-stock items to add')
      return
    }

    let added = 0
    for (const w of inStockItems) {
      addItem({
        productId: w.product.id,
        variantId: null,
        quantity: 1,
        priceSnapshot: w.product.price,
        name: w.product.name,
        image: getProductImage(w.product.images),
        variantLabel: null,
        slug: w.product.slug,
        stock: w.product.stock,
        currentPrice: w.product.price,
      })
      added++

      // Sync with server
      try {
        const res = await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId: w.product.id, quantity: 1 }),
        })
        const data = await res.json()
        if (res.ok && data.success) {
          const serverItem = (data.data.items ?? []).find(
            (i: { productId: string; variantId: string | null; id: string }) =>
              i.productId === w.product.id && i.variantId === null
          )
          if (serverItem) {
            updateItemId(w.product.id, null, serverItem.id)
          }
        }
      } catch {
        // Silent
      }
    }

    toast.success(
      `Added ${added} item${added !== 1 ? 's' : ''} to cart`
    )
  }

  if (isLoading) {
    return (
      <main className="bg-surface-page min-h-screen pb-16 md:pb-0">
        <div className="max-w-screen-xl mx-auto px-3 md:px-6 lg:px-8 py-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white border border-surface-border rounded overflow-hidden">
                <div className="h-24 md:h-[110px] bg-gray-100 animate-pulse" />
                <div className="p-2.5 space-y-1.5">
                  <div className="h-2.5 bg-gray-100 rounded animate-pulse" />
                  <div className="h-3 bg-gray-200 rounded animate-pulse" />
                  <div className="h-7 bg-gray-100 rounded animate-pulse mt-1" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="bg-surface-page min-h-screen pb-16 md:pb-0">
      <div className="max-w-screen-xl mx-auto px-3 md:px-6 lg:px-8 py-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Heart className="w-5 h-5 text-brand" />
              My Wishlist
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">
              {count} saved {count === 1 ? 'product' : 'products'}
            </p>
          </div>

          {items.length > 0 && (
            <button
              onClick={handleAddAllToCart}
              className="flex items-center gap-1.5 bg-brand hover:bg-brand-dark text-white font-semibold text-xs px-3 py-2 rounded-sm transition-colors"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              Add All to Cart
            </button>
          )}
        </div>

        {items.length === 0 ? (
          /* Empty state */
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-brand-muted rounded-full flex items-center justify-center mb-4">
              <Heart className="w-8 h-8 text-brand" />
            </div>
            <h2 className="text-base font-semibold text-gray-900 mb-2">
              Your wishlist is empty
            </h2>
            <p className="text-xs text-gray-400 mb-5 max-w-xs">
              Save products you love by clicking the heart icon on any product.
            </p>
            <Link
              href="/products"
              className="bg-brand hover:bg-brand-dark text-white font-semibold text-sm px-5 py-2.5 rounded-sm transition-colors"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
            {items.map((w) => (
             <ProductCard
                key={w.wishlistId}
                product={{ ...w.product, createdAt: new Date(w.product.createdAt) }}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}