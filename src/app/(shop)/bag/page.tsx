// src/app/(shop)/bag/page.tsx
import type { Metadata } from 'next'
import { db } from '@/lib/db'
import { BagClient } from '@/components/cart/BagClient'

export const metadata: Metadata = {
  title: 'Your Shopping Bag',
  description:
    'Review the frocks in your Mika bag, update quantities and proceed to Cash on Delivery checkout.',
  robots: { index: false },
}

export default async function BagPage() {
  const [deliverySettings, codSettings] = await Promise.all([
    db.deliverySettings.findFirst({
      select: {
        freeThreshold: true,
        freeEnabled: true,
        defaultDaysMin: true,
        defaultDaysMax: true,
      },
    }),
    db.codSettings.findFirst({ select: { enabled: true } }),
  ]).catch(() => [null, null] as const)

  return (
    <BagClient
      freeThreshold={
        deliverySettings ? Number(deliverySettings.freeThreshold) : 0
      }
      freeEnabled={deliverySettings?.freeEnabled ?? false}
      daysMin={deliverySettings?.defaultDaysMin ?? 2}
      daysMax={deliverySettings?.defaultDaysMax ?? 4}
      codEnabled={codSettings?.enabled ?? true}
    />
  )
}
