// src/components/product/ProductDetailClient.tsx
'use client'

import { useMemo, useState } from 'react'
import { ProductImageGallery } from './ProductImageGallery'
import { ProductInfo } from './ProductInfo'
import { ProductDetailsTabs } from './ProductDetailsTabs'
import type { ProductDetailData } from '@/types'

interface ProductDetailClientProps {
  product: ProductDetailData
  freeThreshold: number
  daysMin: number
  daysMax: number
  codEnabled: boolean
  codNote: string | null
}

/**
 * Owns the selected-colour state so the gallery and product info stay in sync.
 */
export function ProductDetailClient({
  product,
  freeThreshold,
  daysMin,
  daysMax,
  codEnabled,
  codNote,
}: ProductDetailClientProps) {
  const initialColorId = useMemo(() => {
    const withStock = product.colors.find((color) =>
      product.variants.some(
        (variant) => variant.colorId === color.id && variant.stock > 0
      )
    )
    return withStock?.id ?? product.colors[0]?.id ?? null
  }, [product.colors, product.variants])

  const [selectedColorId, setSelectedColorId] = useState<string | null>(
    initialColorId
  )

  const selectedColor =
    product.colors.find((color) => color.id === selectedColorId) ?? null

  const galleryImages =
    selectedColor && selectedColor.images.length > 0
      ? selectedColor.images
      : product.images

  return (
    <>
      <div className="grid items-start gap-7 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
        <ProductImageGallery
          key={selectedColorId ?? 'default'}
          images={galleryImages}
          productName={product.name}
          productId={product.id}
        />
        <ProductInfo
          product={product}
          selectedColorId={selectedColorId}
          onColorChange={setSelectedColorId}
          freeThreshold={freeThreshold}
          daysMin={daysMin}
          daysMax={daysMax}
          codEnabled={codEnabled}
          codNote={codNote}
        />
      </div>

      <div className="mt-10 md:mt-14">
        <ProductDetailsTabs product={product} />
      </div>
    </>
  )
}
