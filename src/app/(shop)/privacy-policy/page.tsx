// src/app/(shop)/privacy-policy/page.tsx
import type { Metadata } from 'next'
import { InfoPage } from '@/components/shared/InfoPage'
import { brand } from '@/config/brand'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: `How ${brand.name} collects and uses your personal information.`,
}

export default function PrivacyPolicyPage() {
  return (
    <InfoPage
      eyebrow="Privacy"
      title="Privacy Policy"
      intro={`This policy explains what information ${brand.name} collects when you shop with us and how we use it.`}
      sections={[
        {
          heading: 'What we collect',
          bullets: [
            'Contact details you give us at checkout, such as your name, phone number, optional email address and delivery address.',
            'Your order details, including the frocks, sizes, colours and quantities you purchase.',
            'Basic usage information needed to keep the store secure and working properly.',
          ],
        },
        {
          heading: 'How we use it',
          bullets: [
            'To process, pack and deliver your order and to contact you about it.',
            'To provide customer support, handle returns or exchanges, and keep records of orders.',
            'We do not sell your personal information.',
          ],
        },
        {
          heading: 'Guest checkout',
          bullets: [
            'You can check out without creating an account. We only ask for the details needed to deliver your order.',
          ],
        },
        {
          heading: 'Your choices',
          body: [
            `You can ask us to update or delete your contact details by emailing ${brand.contact.email}. Please include your order number so we can locate your records.`,
          ],
        },
      ]}
    />
  )
}
