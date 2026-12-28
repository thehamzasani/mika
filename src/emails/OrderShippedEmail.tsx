// src/emails/OrderShippedEmail.tsx
import {
  Body, Button, Container, Head, Heading, Hr, Html,
  Preview, Section, Text, Tailwind,
} from '@react-email/components'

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
      <Preview>Your order {orderNumber} has been shipped! — TechBazaar PK</Preview>
      <Tailwind>
        <Body className="bg-gray-100 font-sans">
          <Container className="bg-white max-w-xl mx-auto my-8 rounded-lg overflow-hidden">
            <Section className="bg-[#1557a0] px-8 py-6">
              <Heading className="text-white text-2xl font-bold m-0">
                TechBazaar <span className="text-[#f97316]">PK</span>
              </Heading>
            </Section>
            <Section className="px-8 py-8">
              <Heading className="text-gray-900 text-xl font-semibold mt-0">
                Your order is on its way! 🚚
              </Heading>
              <Text className="text-gray-600 text-sm leading-6">
                Hi {customerName}, great news! Your order <strong>{orderNumber}</strong> has been shipped and is on its way to you.
              </Text>

              <Section className="bg-gray-50 rounded p-4 my-4">
                <Text className="text-gray-500 text-xs m-0 mb-1">Tracking Number</Text>
                <Text className="text-gray-900 text-base font-bold font-mono m-0">{trackingNumber}</Text>
                <Hr className="border-gray-200 my-3" />
                <Text className="text-gray-500 text-xs m-0 mb-1">Estimated Delivery</Text>
                <Text className="text-gray-900 text-sm font-semibold m-0">{estimatedDelivery}</Text>
              </Section>

              <Text className="text-gray-600 text-sm leading-6">
                You can track your order using the tracking number above with your courier service. Check the order details page for more information.
              </Text>

              <Section className="text-center my-8">
                <Button
                  href={`${process.env.NEXT_PUBLIC_APP_URL}/orders/${orderId}`}
                  className="bg-[#1557a0] text-white font-semibold px-8 py-3 rounded text-sm no-underline"
                >
                  Track Order
                </Button>
              </Section>

              <Text className="text-gray-500 text-xs">
                If you have any questions about your delivery, please contact us at{' '}
                <a href={`mailto:${process.env.NEXT_PUBLIC_STORE_EMAIL}`} className="text-[#1557a0]">
                  {process.env.NEXT_PUBLIC_STORE_EMAIL}
                </a>
              </Text>
            </Section>
            <Section className="bg-gray-50 px-8 py-4">
              <Text className="text-gray-400 text-xs text-center m-0">
                © {new Date().getFullYear()} TechBazaar PK · {process.env.NEXT_PUBLIC_STORE_ADDRESS}
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}

export default OrderShippedEmail