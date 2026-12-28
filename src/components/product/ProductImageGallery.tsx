// src/components/product/ProductImageGallery.tsx
'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { Heart } from 'lucide-react'
import { getProductImage } from '@/lib/utils'
import { useWishlist } from '@/hooks/useWishlist'

interface ProductImageGalleryProps {
  images: string[]
  productName: string
  productId: string
}

/**
 * Product gallery — swipeable snap carousel with dots on mobile and a
 * thumbnail rail + large image on desktop (per Mika design).
 */
export function ProductImageGallery({
  images,
  productName,
  productId,
}: ProductImageGalleryProps) {
  const displayImages =
    images && images.length > 0 ? images : [getProductImage(images)]
  const [activeIndex, setActiveIndex] = useState(0)
  const trackRef = useRef<HTMLDivElement>(null)

  const { isWishlisted, toggle: toggleWishlist } = useWishlist()
  const wishlisted = isWishlisted(productId)

  function goToSlide(index: number) {
    setActiveIndex(index)
    const track = trackRef.current
    if (!track) return
    const child = track.children[index] as HTMLElement | undefined
    if (child) {
      track.scrollTo({ left: child.offsetLeft - track.offsetLeft, behavior: 'smooth' })
    }
  }

  function handleScroll() {
    const track = trackRef.current
    if (!track) return
    const width = track.clientWidth || 1
    const index = Math.round(track.scrollLeft / width)
    if (index !== activeIndex && index >= 0 && index < displayImages.length) {
      setActiveIndex(index)
    }
  }

  function handleWishlist() {
    toggleWishlist(productId)
  }

  return (
    <div className="flex flex-col gap-3">
      {/* ── Mobile: swipeable snap carousel ─────────────────────────────── */}
      <div className="relative md:hidden">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="no-scrollbar -mx-5 flex snap-x snap-mandatory overflow-x-auto px-5"
          aria-label={`${productName} images`}
        >
          {displayImages.map((image, index) => (
            <div
              key={`${image}-${index}`}
              className="relative aspect-[3/4] w-full shrink-0 snap-center overflow-hidden rounded-2xl bg-blush-tint"
            >
              <Image
                src={image}
                alt={`${productName} — view ${index + 1}`}
                fill
                priority={index === 0}
                sizes="(max-width: 768px) 90vw, 480px"
                className="object-cover"
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={
            wishlisted
              ? `Remove ${productName} from wishlist`
              : `Save ${productName} to wishlist`
          }
          aria-pressed={wishlisted}
          className={`absolute right-3 top-3 inline-flex size-10 items-center justify-center rounded-full bg-white/95 text-plum shadow-sm transition-colors duration-150 hover:bg-blush-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            wishlisted ? 'text-rose-deep' : ''
          }`}
        >
          <Heart
            className={`size-5 ${wishlisted ? 'fill-rose-deep' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {displayImages.length > 1 && (
        <div
          className="flex items-center justify-center gap-2 md:hidden"
          aria-label="Gallery slides"
        >
          {displayImages.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => goToSlide(index)}
              aria-label={`View image ${index + 1}`}
              aria-current={index === activeIndex ? 'true' : undefined}
              className={`h-2 rounded-full transition-all duration-150 ${
                index === activeIndex
                  ? 'w-5 bg-plum'
                  : 'w-2 bg-outline-variant hover:bg-outline'
              }`}
            />
          ))}
        </div>
      )}

      {/* ── Desktop: thumbnail rail + main image ────────────────────────── */}
      <div className="hidden md:grid md:grid-cols-[88px_1fr] md:items-start md:gap-4 lg:grid-cols-[96px_1fr] lg:gap-5">
        {displayImages.length > 1 && (
          <div
            className="flex flex-col gap-3"
            role="group"
            aria-label="Product gallery thumbnails"
          >
            {displayImages.map((image, index) => {
              const isActive = index === activeIndex
              return (
                <button
                  key={`thumb-${image}-${index}`}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`View image ${index + 1}`}
                  aria-pressed={isActive}
                  className="group rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
                >
                  <span
                    className={`relative block aspect-[3/4] w-full overflow-hidden rounded-2xl bg-blush-tint transition-transform duration-250 group-hover:scale-[1.02] ${
                      isActive
                        ? 'ring-2 ring-rose-deep'
                        : 'ring-1 ring-rose-deep/20'
                    }`}
                  >
                    <Image
                      src={image}
                      alt=""
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </span>
                  <span
                    className={`mt-1.5 block text-center text-xs font-bold ${
                      isActive ? 'text-plum' : 'text-plum/70'
                    }`}
                  >
                    {index === 0 ? 'Front' : `View ${index + 1}`}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        <div
          className={`relative w-full overflow-hidden rounded-2xl bg-blush-tint ${
            displayImages.length > 1
              ? 'aspect-[3/4]'
              : 'aspect-[3/4] md:col-span-2'
          }`}
        >
          <Image
            src={displayImages[activeIndex] ?? displayImages[0]}
            alt={`${productName} — view ${activeIndex + 1}`}
            fill
            priority
            sizes="(min-width: 1024px) 560px, (min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={
              wishlisted
                ? `Remove ${productName} from wishlist`
                : `Save ${productName} to wishlist`
            }
            aria-pressed={wishlisted}
            className={`absolute right-4 top-4 inline-flex size-11 items-center justify-center rounded-full bg-cream/95 text-plum shadow-sm transition-colors duration-150 hover:bg-blush focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              wishlisted ? 'text-rose-deep' : ''
            }`}
          >
            <Heart
              className={`size-5 ${wishlisted ? 'fill-rose-deep' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </div>
  )
}
