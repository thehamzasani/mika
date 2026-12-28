// src/emails/OrderShippedEmail.tsx
import {
  Body, Button, Container, Head, Heading, Hr, Html,
  Preview, Section, Text, Tailwind,
} from '@react-email/components'
import { brand } from '@/config/brand'

interface OrderShippedEmailProps {
  orderNumber: string
  orderId: string
  customerName: string
  trackingNumber: string
  estimatedDelivery: string
}

export function OrderShippedEmail({
  orderNumber,
  orderId,
  customerName,
  trackingNumber,
  estimatedDelivery,
}: OrderShippedEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Your order {orderNumber} has been shipped! — {brand.name}</Preview>
      <Tailwind>
        <Body className="bg-[#FFF9F3] font-sans">
          <Container className="bg-white max-w-xl mx-auto my-8 rounded-[24px] overflow-hidden">
            <Section className="bg-[#4A2E4F] px-8 py-6">
              <Heading className="text-[#FFF9F3] text-2xl font-bold m-0">
                {brand.name}
              </Heading>
            </Section>
            <Section className="px-8 py-8">
              <Heading className="text-[#4A2E4F] text-xl font-semibold mt-0">
                Your order is on its way! 🚚
              </Heading>
              <Text className="text-[#735477] text-sm leading-6">
                Hi {customerName}, great news! Your order <strong>{orderNumber}</strong> has been shipped and is on its way to you.
              </Text>

              <Section className="bg-[#FFECEE] rounded-[16px] p-4 my-4">
                <Text className="text-[#8D6C91] text-xs m-0 mb-1">Tracking Number</Text>
                <Text className="text-[#4A2E4F] text-base font-bold font-mono m-0">{trackingNumber}</Text>
                <Hr className="border-[#F2DEE0] my-3" />
                <Text className="text-[#8D6C91] text-xs m-0 mb-1">Estimated Delivery</Text>
                <Text className="text-[#4A2E4F] text-sm font-semibold m-0">{estimatedDelivery}</Text>
              </Section>

              <Text className="text-[#735477] text-sm leading-6">
                You can track your order using the tracking number above with your courier service. Check the order details page for more information.
              </Text>

              <Section className="text-center my-8">
                <Button
                  href={`${process.env.NEXT_PUBLIC_APP_URL}/orders/${orderId}`}
                  className="bg-[#F7B7C3] text-[#4A2E4F] font-bold px-8 py-3 rounded-full text-sm no-underline"
                >
                  Track Order
                </Button>
              </Section>

              <Text className="text-[#8D6C91] text-xs">
                If you have any questions about your delivery, please contact us at{' '}
                <a href={`mailto:${brand.contact.email}`} className="text-[#82505B]">
                  {brand.contact.email}
                </a>
              </Text>
            </Section>
            <Section className="bg-[#FFECEE] px-8 py-4">
              <Text className="text-[#735477] text-xs text-center m-0">
                © {new Date().getFullYear()} {brand.name} · {brand.contact.address}
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}

export default OrderShippedEmail
