// src/emails/OrderCancelledEmail.tsx
import {
  Body, Button, Container, Head, Heading, Hr, Html,
  Preview, Section, Text, Tailwind,
} from '@react-email/components'

interface OrderCancelledEmailProps {
  orderNumber: string
  customerName: string
  reason: string
  total: number
  paymentMethod: string
}

function formatPKR(amount: number) {
  return `Rs. ${Math.round(amount).toLocaleString('en-PK')}`
}

export function OrderCancelledEmail({
  orderNumber,
  customerName,
  reason,
  total,
  paymentMethod,
}: OrderCancelledEmailProps) {
  const isCOD = paymentMethod === 'COD'

  return (
    <Html>
      <Head />
      <Preview>Order {orderNumber} has been cancelled — TechBazaar PK</Preview>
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
                Order Cancelled
              </Heading>
              <Text className="text-gray-600 text-sm leading-6">
                Hi {customerName}, your order <strong>{orderNumber}</strong> has been cancelled.
              </Text>

              <Section className="bg-red-50 border border-red-200 rounded p-4 my-4">
                <Text className="text-red-800 text-xs font-semibold m-0 mb-1">Cancellation Reason</Text>
                <Text className="text-red-900 text-sm m-0">{reason}</Text>
              </Section>

              <Hr className="border-gray-200" />

              <Heading className="text-gray-900 text-sm font-semibold mt-4 mb-2">
                Refund Information
              </Heading>

              {isCOD ? (
                <Text className="text-gray-600 text-sm leading-6">
                  Since this was a Cash on Delivery order and no payment was collected, no refund is required.
                </Text>
              ) : (
                <Section>
                  <Text className="text-gray-600 text-sm leading-6">
                    A refund of <strong>{formatPKR(total)}</strong> will be processed to your original payment method.
                  </Text>
                  <Text className="text-gray-600 text-sm leading-6">
                    Please allow <strong>5–7 business days</strong> for the refund to appear in your account.
                  </Text>
                </Section>
              )}

              <Text className="text-gray-600 text-sm leading-6 mt-4">
                If you have any questions or would like to place a new order, please don't hesitate to contact us.
              </Text>

              <Section className="text-center my-8">
                <Button
                  href={`${process.env.NEXT_PUBLIC_APP_URL}/products`}
                  className="bg-[#1557a0] text-white font-semibold px-8 py-3 rounded text-sm no-underline"
                >
                  Continue Shopping
                </Button>
              </Section>
            </Section>
            <Section className="bg-gray-50 px-8 py-4">
              <Text className="text-gray-400 text-xs text-center m-0">
                Need help? Contact us at {process.env.NEXT_PUBLIC_STORE_EMAIL}
              </Text>
              <Text className="text-gray-400 text-xs text-center m-0">
                © {new Date().getFullYear()} TechBazaar PK
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}

export default OrderCancelledEmail