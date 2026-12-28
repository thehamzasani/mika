// src/app/(shop)/returns/page.tsx
import type { Metadata } from 'next'
import { InfoPage } from '@/components/shared/InfoPage'
import { brand } from '@/config/brand'

export const metadata: Metadata = {
  title: 'Returns & Exchanges',
  description:
    'How to get help with a Mika order that is not quite right — returns, exchanges and damaged parcels.',
}

export default function ReturnsPage() {
  return (
    <InfoPage
      eyebrow="Returns & Exchanges"
      title="Returns & Exchanges"
      intro="We want every Mika frock to arrive perfect. If something isn’t right, get in touch and our team will help sort it out."
      sections={[
        {
          heading: 'Something wrong with your order?',
          body: [
            'If a frock arrives damaged, the wrong size or different from what you ordered, email us with your order number and a photo of the item and packaging. Our team will review it and confirm the next steps.',
          ],
          bullets: [
            'Keep the frock unworn, with tags attached, until we’ve spoken.',
            'Include your order number so we can find your parcel quickly.',
            `Write to us at ${brand.contact.email}.`,
          ],
        },
        {
          heading: 'Size exchanges',
          body: [
            'Need a different size? Contact us with your order number and the size you need. Exchanges depend on stock availability, and our team will confirm whether the swap is possible and how to send the original back.',
          ],
        },
        {
          heading: 'Before you send anything',
          body: [
            'Please don’t post an item back until our team has confirmed the return or exchange with you, so we can make sure it reaches the right place.',
          ],
        },
      ]}
    />
  )
}
