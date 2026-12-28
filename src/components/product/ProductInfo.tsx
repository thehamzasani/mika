// src/components/product/ProductInfo.tsx
'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Banknote,
  Check,
  Clock,
  Heart,
  Share2,
  ShoppingBag,
  Truck,
} from 'lucide-react'
import { toast } from 'sonner'
import { useCartStore } from '@/store/cartStore'
import { useWishlist } from '@/hooks/useWishlist'
import { formatPrice, getProductImage } from '@/lib/utils'
import { formatSizeLabel } from '@/lib/catalog'
import { PriceDisplay } from '@/components/shared/PriceDisplay'
import { QuantityStepper } from '@/components/shared/QuantityStepper'
import { ProductVariantSelector } from './ProductVariantSelector'
import type { ProductDetailData } from '@/types'

interface ProductInfoProps {
  product: ProductDetailData
  selectedColorId: string | null
  onColorChange: (colorId: string) => void
  freeThreshold: number
  daysMin: number
  daysMax: number
  codEnabled: boolean
  codNote: string | null
}

export function ProductInfo({
  product,
  selectedColorId,
  onColorChange,
  freeThreshold,
  daysMin,
  daysMax,
  codEnabled,
  codNote,
}: ProductInfoProps) {
  const router = useRouter()
  const addItem = useCartStore((s) => s.addItem)
  const { isWishlisted, toggle: toggleWishlist } = useWishlist()

  const [selectedSizeId, setSelectedSizeId] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [showSizeGuide, setShowSizeGuide] = useState(false)

  const selectedColor =
    product.colors.find((c) => c.id === selectedColorId) ?? null
  const selectedSize =
    product.sizes.find((s) => s.id === selectedSizeId) ?? null

  const selectedVariant = useMemo(() => {
    if (product.variants.length === 0) return null
    return (
      product.variants.find((v) => {
        const colorMatch =
          product.colors.length === 0 || v.colorId === selectedColorId
        const sizeMatch = selectedSizeId
          ? v.sizeId === selectedSizeId
          : false
        return colorMatch && sizeMatch
      }) ?? null
    )
  }, [product.variants, product.colors.length, selectedColorId, selectedSizeId])

  const hasVariants = product.variants.length > 0
  const requiresSelection = hasVariants && product.colors.length > 0

  const effectivePrice =
    product.price + (selectedVariant?.priceModifier ?? 0)
  const effectiveStock = hasVariants
    ? selectedVariant
      ? selectedVariant.stock
      : 0
    : product.stock

  const inStock = effectiveStock > 0
  const canAdd = inStock && (!requiresSelection || Boolean(selectedVariant))
  const wishlisted = isWishlisted(product.id)

  const sizeGuideRow = selectedSize
    ? product.sizeChart.find((row) => row.sizeId === selectedSize.id) ?? null
    : null

  function handleColorChange(colorId: string) {
    onColorChange(colorId)
    setSelectedSizeId(null)
    setQuantity(1)
  }

  function handleSizeChange(sizeId: string) {
    setSelectedSizeId(sizeId)
    setQuantity(1)
  }

  function handleAddToBag() {
    if (!canAdd) {
      if (requiresSelection && !selectedVariant) {
        toast.error(
          product.colors.length > 0 && !selectedColorId
            ? 'Please choose a colour first'
            : 'Please choose a size first'
        )
      }
      return
    }

    const variantLabel =
      selectedColor && selectedSize
        ? `${selectedColor.name} · ${formatSizeLabel(selectedSize.label)}`
        : selectedSize
          ? formatSizeLabel(selectedSize.label)
          : selectedColor
            ? selectedColor.name
            : null

    addItem({
      productId: product.id,
      variantId: selectedVariant?.id ?? null,
      quantity,
      priceSnapshot: effectivePrice,
      name: product.name,
      image:
        selectedColor?.images?.[0] ?? getProductImage(product.images),
      variantLabel,
      slug: product.slug,
      stock: effectiveStock,
      currentPrice: effectivePrice,
    })

    setAdded(true)
    toast.success(
      `Added ${quantity > 1 ? `${quantity}× ` : ''}${product.name} to your bag`,
      {
        duration: 2200,
        action: {
          label: 'View bag',
          onClick: () => router.push('/bag'),
        },
      }
    )
    setTimeout(() => setAdded(false), 1800)
  }

  function handleShare() {
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator
        .share({ title: product.name, url: window.location.href })
        .catch(() => {})
    } else if (navigator?.clipboard) {
      navigator.clipboard
        .writeText(window.location.href)
        .then(() => toast.success('Link copied to clipboard'))
        .catch(() => {})
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Stock + title + price */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {product.occasions.slice(0, 2).map((occasion) => (
              <Link
                key={occasion.id}
                href={`/products?occasion=${occasion.slug}`}
                className="inline-flex items-center rounded-full bg-butter-tint px-3 py-1 text-xs font-bold text-butter-foreground transition-colors hover:bg-butter focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {occasion.name}
              </Link>
            ))}
          </div>
          <span
            className={`text-sm font-bold ${
              hasVariants && !selectedVariant
                ? 'text-muted-foreground'
                : inStock
                  ? 'text-status-success'
                  : 'text-status-error'
            }`}
          >
            {hasVariants && !selectedVariant
              ? 'Select colour & size'
              : !inStock
                ? 'Sold out'
                : effectiveStock <= 3
                  ? `Only ${effectiveStock} left`
                  : 'In Stock'}
          </span>
        </div>

        <h1 className="font-display text-display-lg-mobile font-semibold text-balance text-plum sm:text-[40px] sm:leading-tight">
          {product.name}
        </h1>

        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <PriceDisplay
            price={effectivePrice}
            comparePrice={product.comparePrice}
            size="lg"
          />
          <span className="text-sm text-plum/70">
            Inclusive of all taxes
          </span>
        </div>
      </div>

      <p className="text-pretty text-body-md text-plum/85 sm:text-body-lg">
        {product.description}
      </p>

      {/* Colour + size */}
      {(product.colors.length > 0 || product.sizes.length > 0) && (
        <ProductVariantSelector
          colors={product.colors}
          sizes={product.sizes}
          variants={product.variants}
          selectedColorId={selectedColorId}
          selectedSizeId={selectedSizeId}
          onColorChange={handleColorChange}
          onSizeChange={handleSizeChange}
          onOpenSizeGuide={() => setShowSizeGuide((v) => !v)}
        />
      )}

      {/* Quick size helper */}
      {showSizeGuide && (
        <div className="flex flex-col gap-2 rounded-2xl bg-butter-tint p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-title-sm font-bold text-butter-foreground">
              Quick Fit Guide
            </span>
            <span className="text-xs font-semibold text-butter-foreground/80">
              Between sizes? Size up
            </span>
          </div>
          {sizeGuideRow ? (
            <p className="text-body-md text-butter-foreground/90">
              For size{' '}
              <strong>{formatSizeLabel(sizeGuideRow.label)}</strong>, chest{' '}
              <strong>
                {sizeGuideRow.chest ?? '—'} {sizeGuideRow.unit}
              </strong>{' '}
              and frock length{' '}
              <strong>
                {sizeGuideRow.length ?? '—'} {sizeGuideRow.unit}
              </strong>
              . See the full chart below for every size.
            </p>
          ) : (
            <p className="text-body-md text-butter-foreground/90">
              Our frocks fit true to age. Pick her usual age size; if she is
              between sizes or you prefer extra twirl room, size up.
            </p>
          )}
          {product.sizeChart.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setShowSizeGuide(false)
                document
                  .getElementById('details-tabs')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }}
              className="w-fit text-sm font-bold text-butter-foreground underline underline-offset-2 hover:text-plum"
            >
              View full size chart
            </button>
          )}
        </div>
      )}

      {/* Quantity + Add to bag */}
      <div className="flex flex-col gap-3 pt-1">
        <div className="flex items-center gap-3">
          <QuantityStepper
            value={quantity}
            onChange={setQuantity}
            min={1}
            max={Math.max(1, effectiveStock)}
            disabled={!canAdd}
          />
          <button
            type="button"
            onClick={handleAddToBag}
            disabled={!canAdd && !(requiresSelection && !selectedVariant)}
            aria-disabled={!canAdd}
            className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3.5 text-label-lg shadow-sm transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream active:scale-[0.98] sm:px-8 ${
              added
                ? 'bg-status-success text-white'
                : canAdd
                  ? 'bg-rose-deep text-white hover:bg-plum'
                  : 'cursor-not-allowed bg-blush-tint text-plum/50'
            }`}
          >
            {added ? (
              <>
                <Check className="size-5" aria-hidden="true" />
                Added to Bag
              </>
            ) : (
              <>
                <ShoppingBag className="size-5" aria-hidden="true" />
                {!inStock && selectedVariant
                  ? 'Sold Out'
                  : requiresSelection && !selectedVariant
                    ? 'Select Colour & Size'
                    : `Add to Bag — ${formatPrice(effectivePrice)}`}
              </>
            )}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-pressed={wishlisted}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              wishlisted
                ? 'border-rose-deep/30 bg-blush-tint text-rose-deep'
                : 'border-outline-variant bg-white text-plum hover:bg-blush-tint'
            }`}
          >
            <Heart
              className={`size-4 ${wishlisted ? 'fill-rose-deep' : ''}`}
              aria-hidden="true"
            />
            {wishlisted ? 'Saved to Wishlist' : 'Add to Wishlist'}
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-white px-4 py-2 text-xs font-bold text-plum transition-colors duration-150 hover:bg-blush-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Share2 className="size-4" aria-hidden="true" />
            Share
          </button>
        </div>
      </div>

      {/* Delivery + COD facts */}
      <ul className="flex flex-col gap-3 border-t border-rose-deep/15 pt-4 text-body-md text-plum/85">
        <li className="flex items-start gap-3">
          <Truck className="mt-0.5 size-5 shrink-0 text-rose-deep" aria-hidden="true" />
          <span>
            {freeThreshold > 0
              ? `Free delivery on orders over ${formatPrice(freeThreshold)}`
              : 'Province-based delivery fees shown at checkout'}
          </span>
        </li>
        <li className="flex items-start gap-3">
          <Clock className="mt-0.5 size-5 shrink-0 text-rose-deep" aria-hidden="true" />
          <span>
            Delivery in{' '}
            <strong className="font-bold text-plum">
              {daysMin}–{daysMax} business days
            </strong>{' '}
            depending on your province
          </span>
        </li>
        {codEnabled && (
          <li className="flex items-start gap-3">
            <Banknote className="mt-0.5 size-5 shrink-0 text-status-success" aria-hidden="true" />
            <span>
              <strong className="font-bold text-plum">
                Cash on Delivery
              </strong>{' '}
              available nationwide — pay when your parcel arrives.
              {codNote ? (
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {codNote}
                </span>
              ) : null}
            </span>
          </li>
        )}
      </ul>
    </div>
  )
}
