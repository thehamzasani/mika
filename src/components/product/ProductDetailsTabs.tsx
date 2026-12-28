// src/components/product/ProductDetailsTabs.tsx
'use client'

import { useState } from 'react'
import { Sparkles, Leaf, Droplets, Scissors } from 'lucide-react'
import { formatSizeLabel } from '@/lib/catalog'
import type { ProductDetailData } from '@/types'

interface ProductDetailsTabsProps {
  product: ProductDetailData
}

type TabKey = 'fabric' | 'size'

/**
 * Fabric & care + optional size chart tabs (reviews render separately only
 * once real reviews exist).
 */
export function ProductDetailsTabs({ product }: ProductDetailsTabsProps) {
  const hasSizeChart = product.sizeChart.length > 0
  const [activeTab, setActiveTab] = useState<TabKey>('fabric')

  const fabricDetails = [
    {
      icon: Scissors,
      title: 'Fabric',
      body: product.fabric ?? 'Soft, breathable fabric chosen for all-day comfort.',
    },
    {
      icon: Sparkles,
      title: 'Finish',
      body: 'Thoughtfully finished seams and hand-checked details, ready for twirling.',
    },
    {
      icon: Droplets,
      title: 'Wash & Care',
      body:
        product.careInstructions ??
        'Gentle cold wash with like colours. Line dry in shade.',
    },
  ]

  return (
    <section
      id="details-tabs"
      className="scroll-mt-24 border-t border-rose-deep/15 pt-8"
    >
      <div
        className="flex items-center gap-8 border-b border-rose-deep/20"
        role="tablist"
        aria-label="Product details"
      >
        <button
          type="button"
          role="tab"
          id="tab-fabric"
          aria-selected={activeTab === 'fabric'}
          aria-controls="panel-fabric"
          onClick={() => setActiveTab('fabric')}
          className={`-mb-px border-b-2 pb-3 font-heading text-title-md font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            activeTab === 'fabric'
              ? 'border-rose-deep text-rose-deep'
              : 'border-transparent text-plum/70 hover:text-plum'
          }`}
        >
          Fabric &amp; Care
        </button>
        {hasSizeChart && (
          <button
            type="button"
            role="tab"
            id="tab-size"
            aria-selected={activeTab === 'size'}
            aria-controls="panel-size"
            onClick={() => setActiveTab('size')}
            className={`-mb-px border-b-2 pb-3 font-heading text-title-md font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              activeTab === 'size'
                ? 'border-rose-deep text-rose-deep'
                : 'border-transparent text-plum/70 hover:text-plum'
            }`}
          >
            Size Chart
          </button>
        )}
      </div>

      {activeTab === 'fabric' && (
        <div
          id="panel-fabric"
          role="tabpanel"
          aria-labelledby="tab-fabric"
          className="grid gap-6 pt-6 sm:grid-cols-3 sm:gap-8"
        >
          {fabricDetails.map((detail) => {
            const Icon = detail.icon
            return (
              <div key={detail.title} className="flex flex-col gap-1.5">
                <h3 className="flex items-center gap-2 text-title-sm font-bold text-plum">
                  <Icon className="size-4 text-rose-deep" aria-hidden="true" />
                  {detail.title}
                </h3>
                <p className="text-pretty text-body-md text-plum/80">
                  {detail.body}
                </p>
              </div>
            )
          })}
        </div>
      )}

      {activeTab === 'size' && hasSizeChart && (
        <div
          id="panel-size"
          role="tabpanel"
          aria-labelledby="tab-size"
          className="flex flex-col gap-3 pt-6"
        >
          <div className="overflow-x-auto rounded-2xl border border-outline-variant/60 bg-white">
            <table className="w-full min-w-[420px] border-collapse text-left">
              <thead>
                <tr className="border-b border-rose-deep/15 bg-blush-tint/60">
                  <th scope="col" className="px-4 py-3 text-title-sm font-bold text-plum">
                    Age / Size
                  </th>
                  <th scope="col" className="px-4 py-3 text-title-sm font-bold text-plum">
                    Chest ({product.sizeChart[0]?.unit ?? 'in'})
                  </th>
                  <th scope="col" className="px-4 py-3 text-title-sm font-bold text-plum">
                    Frock Length ({product.sizeChart[0]?.unit ?? 'in'})
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-deep/10 text-body-md text-plum/85 tabular-nums">
                {product.sizeChart.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3 font-bold text-plum">
                      {formatSizeLabel(row.label)}
                    </td>
                    <td className="px-4 py-3">
                      {row.chest !== null ? `${row.chest}"` : '—'}
                    </td>
                    <td className="px-4 py-3">
                      {row.length !== null ? `${row.length}"` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Leaf className="size-3.5 text-rose-deep" aria-hidden="true" />
            Measurements are of the garment laid flat. Between sizes? We
            recommend sizing up for extra twirl room.
          </p>
        </div>
      )}
    </section>
  )
}
