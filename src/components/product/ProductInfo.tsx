// src/components/product/ProductInfo.tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ShoppingCart,
  Heart,
  Truck,
  Clock,
  Banknote,
  Check,
  Share2,
} from 'lucide-react'
import { toast } from 'sonner'
import { useCartStore } from '@/store/cartStore'
import { getProductImage, formatPrice, calculateDiscountPercent } from '@/lib/utils'
import { PKR_CURRENCY } from '@/lib/constants'
import { PriceDisplay } from '@/components/shared/PriceDisplay'
import { RatingStars } from '@/components/shared/RatingStars'
import { ProductVariantSelector } from './ProductVariantSelector'

interface Variant {
  id: string
  name: string
  value: string
  priceModifier: number
  stock: number
  sku: string | null
  isActive: boolean
}

interface ProductInfoProps {
  product: {
    id: string
    name: string
    slug: string
    sku: string
    price: number
    comparePrice: number | null
    stock: number
    images: string[]
    specs: unknown
    brand: { id: string; name: string; slug: string } | null
    variants: Variant[]
    avgRating: number
    reviewCount: number
  }
  freeThreshold: number
  daysMin: number
  daysMax: number
}

export function ProductInfo({
  product,
  freeThreshold,
  daysMin,
  daysMax,
}: ProductInfoProps) {
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(
    // Auto-select first in-stock variant
    product.variants.find((v) => v.stock > 0) ?? null
  )
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [wishlisted, setWishlisted] = useState(false)

  const addItem = useCartStore((s) => s.addItem)

  // Effective price with variant modifier
  const effectivePrice = selectedVariant
    ? product.price + selectedVariant.priceModifier
    : product.price

  // Effective stock
  const effectiveStock = selectedVariant
    ? selectedVariant.stock
    : product.stock

  const isOutOfStock = effectiveStock === 0

  // Discount percent
  const discountPercent =
    product.comparePrice && product.comparePrice > effectivePrice
      ? calculateDiscountPercent(effectivePrice, product.comparePrice)
      : 0

  // Specs as key-value pairs
  const specs =
    product.specs &&
    typeof product.specs === 'object' &&
    !Array.isArray(product.specs)
      ? (product.specs as Record<string, string>)
      : null

  function scrollToReviews() {
    document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' })
  }

  function decrementQty() {
    setQuantity((q) => Math.max(1, q - 1))
  }

  function incrementQty() {
    setQuantity((q) => Math.min(effectiveStock, q + 1))
  }

  function handleAddToCart() {
    if (isOutOfStock) return
    if (product.variants.length > 0 && !selectedVariant) {
      toast.error('Please select a variant first')
      return
    }

    addItem({
      productId: product.id,
      variantId: selectedVariant?.id ?? null,
      quantity,
      priceSnapshot: effectivePrice,
      name: product.name,
      image: getProductImage(product.images),
      variantLabel: selectedVariant
        ? `${selectedVariant.name}: ${selectedVariant.value}`
        : null,
      slug: product.slug,
      stock: effectiveStock,
      currentPrice: effectivePrice,
    })

    setAdded(true)
    toast.success(`Added ${quantity > 1 ? `${quantity}×` : ''} "${product.name}" to cart`)
    setTimeout(() => setAdded(false), 2000)
  }

  function handleWishlist() {
    setWishlisted((w) => !w)
    toast.success(wishlisted ? 'Removed from wishlist' : 'Added to wishlist')
  }

  function handleShare() {
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator
        .share({
          title: product.name,
          url: window.location.href,
        })
        .catch(() => {})
    } else {
      navigator?.clipboard?.writeText(window.location.href).then(() => {
        toast.success('Link copied to clipboard')
      })
    }
  }

  return (
    <div className="space-y-4">
      {/* Brand */}
      {product.brand && (
        <Link
          href={`/products?brand=${product.brand.slug}`}
          className="inline-block text-[10px] font-bold uppercase tracking-widest text-brand hover:text-brand-dark transition-colors"
        >
          {product.brand.name}
        </Link>
      )}

      {/* Product name */}
      <h1 className="text-lg md:text-xl font-bold text-gray-900 leading-snug">
        {product.name}
      </h1>

      {/* SKU + Rating row */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-[10px] text-gray-400">
          SKU: <span className="font-mono text-gray-500">{product.sku}</span>
        </span>
        {product.reviewCount > 0 && (
          <button
            onClick={scrollToReviews}
            className="flex items-center gap-1 hover:opacity-80 transition-opacity"
          >
            <RatingStars rating={product.avgRating} size="md" />
            <span className="text-xs text-brand underline underline-offset-2">
              {product.reviewCount} review{product.reviewCount !== 1 ? 's' : ''}
            </span>
          </button>
        )}
      </div>

      {/* Price */}
      <div className="flex items-start gap-3">
        <PriceDisplay
          price={effectivePrice}
          comparePrice={product.comparePrice}
          size="lg"
          showSave
        />
        {discountPercent > 0 && (
          <span className="bg-accent text-white text-xs font-bold px-2 py-1 rounded-sm mt-0.5">
            -{discountPercent}%
          </span>
        )}
      </div>

      {/* Variants */}
      {product.variants.length > 0 && (
        <div>
          <ProductVariantSelector
            variants={product.variants}
            selectedVariantId={selectedVariant?.id ?? null}
            onSelect={(v) => {
              setSelectedVariant(v)
              setQuantity(1)
            }}
          />
        </div>
      )}

      {/* Stock status */}
      <div>
        {isOutOfStock ? (
          <span className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 px-2.5 py-1 rounded-sm">
            Out of Stock
          </span>
        ) : effectiveStock <= 3 ? (
          <span className="text-xs font-semibold text-red-600">
            Only {effectiveStock} left!
          </span>
        ) : effectiveStock <= 10 ? (
          <span className="text-xs text-amber-600">
            Only {effectiveStock} left
          </span>
        ) : (
          <span className="text-xs text-green-600 font-semibold">
            ✓ In Stock
          </span>
        )}
      </div>

      {/* Quantity + Add to Cart */}
      <div className="flex items-center gap-3">
        {/* Quantity stepper */}
        {!isOutOfStock && (
          <div className="flex items-center border border-surface-border rounded-sm overflow-hidden">
            <button
              onClick={decrementQty}
              disabled={quantity <= 1}
              className="w-8 h-9 flex items-center justify-center text-gray-600 hover:bg-brand-muted hover:text-brand transition-colors disabled:opacity-40 disabled:cursor-not-allowed border-r border-surface-border text-sm"
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="w-10 h-9 flex items-center justify-center text-sm font-semibold text-gray-900 bg-white">
              {quantity}
            </span>
            <button
              onClick={incrementQty}
              disabled={quantity >= effectiveStock}
              className="w-8 h-9 flex items-center justify-center text-gray-600 hover:bg-brand-muted hover:text-brand transition-colors disabled:opacity-40 disabled:cursor-not-allowed border-l border-surface-border text-sm"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
        )}

        {/* Add to Cart */}
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock || (product.variants.length > 0 && !selectedVariant)}
          className={`flex-1 flex items-center justify-center gap-2 text-sm font-semibold py-2.5 rounded-sm transition-colors ${
            isOutOfStock
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : added
              ? 'bg-green-600 text-white'
              : 'bg-brand hover:bg-brand-dark text-white'
          }`}
        >
          {added ? (
            <>
              <Check className="w-4 h-4" />
              Added to Cart
            </>
          ) : isOutOfStock ? (
            'Out of Stock'
          ) : (
            <>
              <ShoppingCart className="w-4 h-4" />
              Add to Cart
            </>
          )}
        </button>
      </div>

      {/* Wishlist + Share */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleWishlist}
          className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 border rounded-sm transition-colors ${
            wishlisted
              ? 'border-red-300 text-red-500 bg-red-50 hover:bg-red-100'
              : 'border-surface-border text-gray-600 hover:border-brand hover:text-brand'
          }`}
        >
          <Heart
            className={`w-3.5 h-3.5 ${wishlisted ? 'fill-red-500 text-red-500' : ''}`}
          />
          {wishlisted ? 'Wishlisted' : 'Add to Wishlist'}
        </button>

        <button
          onClick={handleShare}
          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 border border-surface-border text-gray-600 hover:border-brand hover:text-brand rounded-sm transition-colors"
        >
          <Share2 className="w-3.5 h-3.5" />
          Share
        </button>
      </div>

      {/* Delivery info box */}
      <div className="border border-surface-border rounded p-3 space-y-2">
        <div className="flex items-center gap-2 text-xs">
          <Truck className="w-4 h-4 text-brand flex-shrink-0" />
          <span className="text-gray-700">
            Free delivery on orders above{' '}
            <strong className="text-brand">
              {formatPrice(freeThreshold, PKR_CURRENCY)}
            </strong>
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <span className="text-gray-500">
            Delivery in{' '}
            <strong>
              {daysMin}–{daysMax} business days
            </strong>{' '}
            depending on your location
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <Banknote className="w-4 h-4 text-green-600 flex-shrink-0" />
          <span className="text-green-700 font-semibold">
            Cash on Delivery available nationwide
          </span>
        </div>
      </div>

      {/* Specs table */}
      {specs && Object.keys(specs).length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-gray-900 border-b border-surface-border pb-2 mb-2">
            Specifications
          </h3>
          <div className="border border-surface-border rounded overflow-hidden">
            <table className="w-full text-xs">
              <tbody>
                {Object.entries(specs).map(([key, value], i) => (
                  <tr
                    key={key}
                    className={`${
                      i % 2 === 0 ? 'bg-white' : 'bg-surface-hover'
                    } border-b border-surface-border last:border-b-0`}
                  >
                    <td className="px-3 py-2 font-semibold text-gray-600 w-2/5 border-r border-surface-border">
                      {key}
                    </td>
                    <td className="px-3 py-2 text-gray-800">{String(value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}