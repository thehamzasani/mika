// src/components/product/ProductImageGallery.tsx
'use client'

import { useState } from 'react'
import Image from 'next/image'
import { getProductImage } from '@/lib/utils'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface ProductImageGalleryProps {
  images: string[]
  productName: string
}

export function ProductImageGallery({
  images,
  productName,
}: ProductImageGalleryProps) {
    console.log('images received:', JSON.stringify(images))
  const [activeIndex, setActiveIndex] = useState(0)

  const displayImages =
    images && images.length > 0 ? images : ['/images/placeholder.svg']
  const activeImage = displayImages[activeIndex] ?? getProductImage(images)

  function prev() {
    setActiveIndex((i) => (i === 0 ? displayImages.length - 1 : i - 1))
  }

  function next() {
    setActiveIndex((i) => (i === displayImages.length - 1 ? 0 : i + 1))
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Main image */}
      <div className="relative bg-white border border-surface-border rounded overflow-hidden aspect-square md:aspect-[4/3] lg:aspect-square flex items-center justify-center p-4 md:p-6">
        <Image
          src={activeImage}
          alt={`${productName} — image ${activeIndex + 1}`}
          width={600}
          height={600}
          className="object-contain w-full h-full max-h-[360px] md:max-h-[460px]"
          priority
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 580px"
        />

        {/* Arrow controls — shown only when > 1 image */}
        {displayImages.length > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white border border-surface-border rounded-full flex items-center justify-center shadow-sm hover:border-brand hover:text-brand transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={next}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white border border-surface-border rounded-full flex items-center justify-center shadow-sm hover:border-brand hover:text-brand transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Dot indicators */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
              {displayImages.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveIndex(i)}
                  className={`w-1.5 h-1.5 rounded-full transition-colors ${
                    i === activeIndex ? 'bg-brand' : 'bg-gray-300'
                  }`}
                  aria-label={`Image ${i + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Thumbnails — horizontal scroll */}
      {displayImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {displayImages.map((img, i) => (
            <button
              key={i}
              onClick={() => setActiveIndex(i)}
              className={`flex-shrink-0 w-14 h-14 md:w-16 md:h-16 border-2 rounded overflow-hidden bg-white flex items-center justify-center transition-colors ${
                i === activeIndex
                  ? 'border-brand'
                  : 'border-surface-border hover:border-gray-300'
              }`}
              aria-label={`View image ${i + 1}`}
            >
              <Image
                src={img}
                alt={`${productName} thumbnail ${i + 1}`}
                width={64}
                height={64}
                className="object-contain w-full h-full p-1"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}