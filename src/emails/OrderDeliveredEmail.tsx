// src/emails/OrderDeliveredEmail.tsx
import {
  Body, Button, Container, Head, Heading, Hr, Html,
  Preview, Section, Text, Tailwind,
} from '@react-email/components'

interface OrderItem {
  productId: string
  name: string
  slug: string
}

interface OrderDeliveredEmailProps {
  orderNumber: string
  orderId: string
  customerName: string
  items: OrderItem[]
}

export function OrderDeliveredEmail({
  orderNumber,
  orderId,
  customerName,
  items,
}: OrderDeliveredEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Order {orderNumber} delivered — Share your review! — TechBazaar PK</Preview>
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
                Order Delivered! 🎉
              </Heading>
              <Text className="text-gray-600 text-sm leading-6">
                Hi {customerName}, your order <strong>{orderNumber}</strong> has been delivered. We hope you love your purchase!
              </Text>

              <Section className="bg-green-50 border border-green-200 rounded p-4 my-4">
                <Text className="text-green-800 text-sm font-semibold m-0">
                  ✓ Successfully delivered
                </Text>
              </Section>

              <Heading className="text-gray-900 text-sm font-semibold mt-6 mb-3">
                Share your experience
              </Heading>
              <Text className="text-gray-600 text-sm leading-6">
                Your review helps other customers make better decisions. It only takes a minute!
              </Text>

              {items.map((item) => (
                <Section key={item.productId} className="border border-gray-100 rounded p-3 mb-2">
                  <Text className="text-gray-900 text-xs font-semibold m-0 mb-2">{item.name}</Text>
                  <Button
                    href={`${process.env.NEXT_PUBLIC_APP_URL}/products/${item.slug}#reviews`}
                    className="bg-[#f97316] text-white font-semibold px-4 py-2 rounded text-xs no-underline"
                  >
                    Write a Review ★
                  </Button>
                </Section>
              ))}

              <Hr className="border-gray-200 my-6" />

              <Section className="text-center">
                <Button
                  href={`${process.env.NEXT_PUBLIC_APP_URL}/orders/${orderId}`}
                  className="bg-[#1557a0] text-white font-semibold px-8 py-3 rounded text-sm no-underline"
                >
                  View Order Details
                </Button>
              </Section>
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

export default OrderDeliveredEmail