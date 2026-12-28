// src/components/product/ProductCard.tsx
'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Heart, Plus, Check } from 'lucide-react'
import { toast } from 'sonner'
import { useCartStore } from '@/store/cartStore'
import { getProductImage, formatPrice } from '@/lib/utils'
import { formatAgeRange } from '@/lib/catalog'
import { useWishlist } from '@/hooks/useWishlist'
import type { ProductCardData } from '@/types'

interface ProductCardProps {
  product: ProductCardData
}

export function ProductCard({ product }: ProductCardProps) {
  const [added, setAdded] = useState(false)
  const addItem = useCartStore((s) => s.addItem)
  const updateItemId = useCartStore((s) => s.updateItemId)

  const { isWishlisted, toggle: toggleWishlist } = useWishlist()
  const wishlisted = isWishlisted(product.id)

  const isOutOfStock = product.stock === 0
  const hasSale =
    typeof product.comparePrice === 'number' &&
    product.comparePrice > product.price
  const ageRange = formatAgeRange(product.sizes)
  const colors = product.colors ?? []
  const hasVariants = product.hasVariants ?? false

  async function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    if (isOutOfStock || hasVariants) return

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
    toast.success('Added to bag', { duration: 1500 })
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
      // Silent — item stays in local bag
    }
  }

  function handleWishlist(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    toggleWishlist(product.id)
  }

  const primaryImage = getProductImage(product.images)
  const hoverImage =
    product.images && product.images.length > 1 ? product.images[1] : null

  return (
    <article className="group flex h-full flex-col justify-between gap-3 rounded-2xl border border-outline-variant/60 bg-white p-2.5 shadow-soft transition-transform duration-250 hover:-translate-y-0.5 sm:p-3">
      <div className="flex flex-col gap-3">
        {/* Image */}
        <div className="relative">
          <Link
            href={`/products/${product.slug}`}
            className="relative block aspect-[3/4] w-full overflow-hidden rounded-xl bg-blush-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <Image
              src={primaryImage}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 22vw"
              className="object-cover transition-opacity duration-250 group-hover:opacity-0"
            />
            {hoverImage && (
              <Image
                src={hoverImage}
                alt=""
                aria-hidden="true"
                fill
                sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 22vw"
                className="object-cover opacity-0 transition-opacity duration-250 group-hover:opacity-100"
              />
            )}

            {hasSale && (
              <span className="absolute left-2 top-2 rounded-full bg-rose-deep px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                Sale
              </span>
            )}
            {isOutOfStock && (
              <span className="absolute bottom-2 left-2 rounded-full bg-plum/90 px-2.5 py-1 text-[10px] font-bold text-cream">
                Sold out
              </span>
            )}
          </Link>

          {/* Wishlist */}
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={
              wishlisted
                ? `Remove ${product.name} from wishlist`
                : `Save ${product.name} to wishlist`
            }
            aria-pressed={wishlisted}
            className={`absolute right-2 top-2 z-10 inline-flex size-8 items-center justify-center rounded-full bg-cream/95 shadow-sm transition-colors duration-150 hover:bg-blush-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              wishlisted ? 'text-rose-deep' : 'text-plum'
            }`}
          >
            <Heart
              className={`size-4 ${wishlisted ? 'fill-rose-deep' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Details */}
        <div className="flex flex-col gap-1">
          <Link
            href={`/products/${product.slug}`}
            className="text-title-sm font-bold text-plum transition-colors hover:text-rose-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="line-clamp-2">{product.name}</span>
          </Link>
          <p className="text-body-sm font-semibold text-muted-foreground">
            {[ageRange, product.category.name].filter(Boolean).join(' · ')}
          </p>

          {colors.length > 0 && (
            <div
              className="flex items-center gap-1.5 pt-0.5"
              aria-label={`Available colours: ${colors
                .map((c) => c.name)
                .join(', ')}`}
            >
              {colors.slice(0, 4).map((color) => (
                <span
                  key={color.name}
                  title={color.name}
                  className="size-4 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(74,46,79,0.15)]"
                  style={{ backgroundColor: color.hex }}
                />
              ))}
              {colors.length > 4 && (
                <span className="text-[10px] font-bold text-muted-foreground">
                  +{colors.length - 4}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Price + add */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="min-w-0">
          <span className="text-title-sm font-bold tabular-nums text-plum">
            {formatPrice(product.price)}
          </span>
          {hasSale && product.comparePrice && (
            <span className="ml-1.5 text-xs text-outline line-through tabular-nums">
              {formatPrice(product.comparePrice)}
            </span>
          )}
        </div>

        {isOutOfStock ? (
          <span className="cursor-not-allowed rounded-full border border-outline-variant bg-cream px-3.5 py-1.5 text-label-sm text-outline">
            Sold out
          </span>
        ) : hasVariants ? (
          <Link
            href={`/products/${product.slug}`}
            aria-label={`Choose size and add ${product.name} to bag`}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-blush px-3.5 py-1.5 text-label-sm text-plum transition-colors duration-150 hover:bg-rose-deep hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-95"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            Add
          </Link>
        ) : (
          <button
            type="button"
            onClick={handleAddToCart}
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-label-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-95 ${
              added
                ? 'bg-status-success text-white'
                : 'bg-blush text-plum hover:bg-rose-deep hover:text-white'
            }`}
          >
            {added ? (
              <>
                <Check className="size-3.5" aria-hidden="true" />
                Added
              </>
            ) : (
              <>
                <Plus className="size-3.5" aria-hidden="true" />
                Add
              </>
            )}
          </button>
        )}
      </div>
    </article>
  )
}
