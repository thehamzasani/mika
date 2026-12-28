// src/app/(shop)/checkout/page.tsx
import type { Metadata } from 'next'
import { CheckoutClient } from '@/components/checkout/CheckoutClient'

export const metadata: Metadata = {
  title: 'Checkout',
  description:
    'Complete your Mika order with guest checkout and Cash on Delivery across Pakistan.',
  robots: { index: false },
}

export default function CheckoutPage() {
  return <CheckoutClient />
}
