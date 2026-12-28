// src/app/(shop)/terms/page.tsx
import type { Metadata } from 'next'
import { InfoPage } from '@/components/shared/InfoPage'
import { brand } from '@/config/brand'

export const metadata: Metadata = {
  title: 'Terms of Use',
  description: `The terms that apply when you shop with ${brand.name}.`,
}

export default function TermsPage() {
  return (
    <InfoPage
      eyebrow="Terms"
      title="Terms of Use"
      intro={`By placing an order on ${brand.name}, you agree to the terms below.`}
      sections={[
        {
          heading: 'Orders & pricing',
          bullets: [
            'All prices are listed in Pakistani Rupees (PKR) and are inclusive of applicable taxes.',
            'Orders are confirmed once our team verifies your contact details and stock availability.',
            'We may cancel or adjust an order if an item is unavailable or a pricing error occurs, and we will contact you first.',
          ],
        },
        {
          heading: 'Payment',
          bullets: [
            'Cash on Delivery is currently the only payment method at checkout.',
            'Please keep the exact order amount ready when your parcel arrives.',
          ],
        },
        {
          heading: 'Delivery',
          bullets: [
            'Delivery charges and estimated timelines depend on your province and are shown at checkout.',
            'Delivery estimates are working-day estimates and may vary due to weather, courier delays or public holidays.',
          ],
        },
        {
          heading: 'Product details',
          bullets: [
            'We try to show colours and fabrics as accurately as possible; slight differences may appear between screens.',
            'Care instructions and size charts are provided on each product page to help you choose well.',
          ],
        },
        {
          heading: 'Questions',
          body: [
            `If you have any questions about these terms, email us at ${brand.contact.email}.`,
          ],
        },
      ]}
    />
  )
}
