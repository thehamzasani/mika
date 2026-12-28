// src/emails/OrderDeliveredEmail.tsx
import {
  Body, Button, Container, Head, Heading, Hr, Html,
  Preview, Section, Text, Tailwind,
} from '@react-email/components'
import { brand } from '@/config/brand'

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
      <Preview>Order {orderNumber} delivered — Share your review! — {brand.name}</Preview>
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
                Order Delivered! 🎉
              </Heading>
              <Text className="text-[#735477] text-sm leading-6">
                Hi {customerName}, your order <strong>{orderNumber}</strong> has been delivered. We hope you love your purchase!
              </Text>

              <Section className="bg-[#D5F9E6] border border-[#BFE3D0] rounded-[16px] p-4 my-4">
                <Text className="text-[#163629] text-sm font-semibold m-0">
                  ✓ Successfully delivered
                </Text>
              </Section>

              <Heading className="text-[#4A2E4F] text-sm font-semibold mt-6 mb-3">
                Share your experience
              </Heading>
              <Text className="text-[#735477] text-sm leading-6">
                Your review helps other parents make better decisions. It only takes a minute!
              </Text>

              {items.map((item) => (
                <Section key={item.productId} className="border border-[#F2DEE0] rounded-[16px] p-3 mb-2">
                  <Text className="text-[#4A2E4F] text-xs font-semibold m-0 mb-2">{item.name}</Text>
                  <Button
                    href={`${process.env.NEXT_PUBLIC_APP_URL}/products/${item.slug}#reviews`}
                    className="bg-[#BFE3D0] text-[#163629] font-bold px-4 py-2 rounded-full text-xs no-underline"
                  >
                    Write a Review
                  </Button>
                </Section>
              ))}

              <Hr className="border-[#F2DEE0] my-6" />

              <Section className="text-center">
                <Button
                  href={`${process.env.NEXT_PUBLIC_APP_URL}/orders/${orderId}`}
                  className="bg-[#F7B7C3] text-[#4A2E4F] font-bold px-8 py-3 rounded-full text-sm no-underline"
                >
                  View Order Details
                </Button>
              </Section>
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

export default OrderDeliveredEmail
