// src/components/product/ProductCard.tsx
'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Heart, ShoppingCart, Check } from 'lucide-react'
import { toast } from 'sonner'
import { useCartStore } from '@/store/cartStore'
import { getProductImage, getStockStatus } from '@/lib/utils'
import { RatingStars } from '@/components/shared/RatingStars'
import { PriceDisplay } from '@/components/shared/PriceDisplay'
import { useWishlist } from '@/hooks/useWishlist'
import type { ProductCardData } from '@/types'

interface ProductCardProps {
  product: ProductCardData
}

export function ProductCard({ product }: ProductCardProps) {
  const [added, setAdded] = useState(false)
  const addItem = useCartStore((s) => s.addItem)
  const updateItemId = useCartStore((s) => s.updateItemId)
  const stockStatus = getStockStatus(product.stock)
  const isNew =
    new Date(product.createdAt).getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000
  const hasSale = typeof product.comparePrice === 'number' && product.comparePrice > product.price

  const { isWishlisted, toggle: toggleWishlist } = useWishlist()
  const wishlisted = isWishlisted(product.id)

  async function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    if (product.stock === 0) return

    addItem({
      productId: product.id,
      variantId: null,
      quantity: 1,
      priceSnapshot: product.price,
      name: product.name,
      image: getProductImage(product.images),
      variantLabel: null,
      slug: product.slug,
      stock: product.stock,
      currentPrice: product.price,
    })

    setAdded(true)
    toast.success('Added to cart', { duration: 1500 })
    setTimeout(() => setAdded(false), 1500)

    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id, quantity: 1 }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        const serverItem = (data.data.items ?? []).find(
          (i: { productId: string; variantId: string | null; id: string }) =>
            i.productId === product.id && i.variantId === null
        )
        if (serverItem) {
          updateItemId(product.id, null, serverItem.id)
        }
      }
    } catch {
      // Silent — item stays in local cart
    }
  }

  function handleWishlist(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    toggleWishlist(product.id)
  }

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block bg-white border border-surface-border rounded hover:border-brand transition-colors duration-150"
    >
      {/* Image area */}
      <div className="relative h-24 md:h-[110px] bg-surface-hover flex items-center justify-center p-2 md:p-3 overflow-hidden">
        <Image
          src={getProductImage(product.images)}
          alt={product.name}
          width={200}
          height={200}
          className="object-contain w-full h-full"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />

        {/* Badges top-left */}
        <div className="absolute top-1.5 left-1.5 flex flex-col gap-1">
          {hasSale && (
            <span className="bg-accent text-white text-[9px] font-bold px-1.5 py-0.5 rounded-sm leading-none">
              SALE
            </span>
          )}
          {isNew && !hasSale && (
            <span className="bg-brand text-white text-[9px] font-bold px-1.5 py-0.5 rounded-sm leading-none">
              NEW
            </span>
          )}
        </div>

        {/* Wishlist top-right */}
        <button
          onClick={handleWishlist}
          className={`absolute top-1.5 right-1.5 w-6 h-6 bg-white border rounded-full flex items-center justify-center transition-colors ${
            wishlisted
              ? 'border-red-300 text-red-500'
              : 'border-surface-border text-gray-400 hover:border-brand hover:text-brand'
          }`}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart
            className={`w-3 h-3 ${wishlisted ? 'fill-red-500 text-red-500' : ''}`}
          />
        </button>
      </div>

      {/* Card body */}
      <div className="p-2 md:p-2.5 space-y-1">
        {product.brand && (
          <p className="text-[9px] md:text-[10px] text-gray-400 uppercase tracking-wide leading-none truncate">
            {product.brand.name}
          </p>
        )}

        <p className="text-[10px] md:text-xs font-semibold text-gray-900 leading-snug line-clamp-2">
          {product.name}
        </p>

        {product.reviewCount > 0 && (
          <RatingStars rating={product.avgRating} count={product.reviewCount} />
        )}

        <PriceDisplay
          price={product.price}
          comparePrice={product.comparePrice}
          showSave={false}
        />

        {stockStatus.badge ? (
          <span
            className={`inline-block text-[9px] font-semibold px-1.5 py-0.5 rounded-sm ${
              product.stock === 0
                ? 'bg-red-50 text-red-600 border border-red-200'
                : 'bg-amber-50 text-amber-600 border border-amber-200'
            }`}
          >
            {stockStatus.label}
          </span>
        ) : (
          <p className={`text-[10px] ${stockStatus.color}`}>{stockStatus.label}</p>
        )}

        <button
          onClick={handleAddToCart}
          disabled={product.stock === 0}
          className={`w-full text-[10px] md:text-xs font-semibold py-1 md:py-1.5 rounded-sm border transition-colors duration-150 flex items-center justify-center gap-1 mt-1 ${
            product.stock === 0
              ? 'border-gray-200 text-gray-400 cursor-not-allowed opacity-40'
              : added
              ? 'border-brand bg-brand text-white'
              : 'border-brand text-brand hover:bg-brand hover:text-white'
          }`}
        >
          {added ? (
            <>
              <Check className="w-3 h-3" />
              Added
            </>
          ) : product.stock === 0 ? (
            'Out of Stock'
          ) : (
            <>
              <ShoppingCart className="w-3 h-3" />
              Add to Cart
            </>
          )}
        </button>
      </div>
    </Link>
  )
}