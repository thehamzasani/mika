// src/emails/OrderCancelledEmail.tsx
import {
  Body, Button, Container, Head, Heading, Hr, Html,
  Preview, Section, Text, Tailwind,
} from '@react-email/components'
import { brand } from '@/config/brand'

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
      <Preview>Order {orderNumber} has been cancelled — {brand.name}</Preview>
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
                Order Cancelled
              </Heading>
              <Text className="text-[#735477] text-sm leading-6">
                Hi {customerName}, your order <strong>{orderNumber}</strong> has been cancelled.
              </Text>

              <Section className="bg-[#FFECEE] border border-[#F7B7C3] rounded-[16px] p-4 my-4">
                <Text className="text-[#82505B] text-xs font-semibold m-0 mb-1">Cancellation Reason</Text>
                <Text className="text-[#4A2E4F] text-sm m-0">{reason}</Text>
              </Section>

              <Hr className="border-[#F2DEE0]" />

              <Heading className="text-[#4A2E4F] text-sm font-semibold mt-4 mb-2">
                Refund Information
              </Heading>

              {isCOD ? (
                <Text className="text-[#735477] text-sm leading-6">
                  Since this was a Cash on Delivery order and no payment was collected, no refund is required.
                </Text>
              ) : (
                <Section>
                  <Text className="text-[#735477] text-sm leading-6">
                    A refund of <strong>{formatPKR(total)}</strong> will be processed to your original payment method.
                  </Text>
                  <Text className="text-[#735477] text-sm leading-6">
                    Please allow <strong>5–7 business days</strong> for the refund to appear in your account.
                  </Text>
                </Section>
              )}

              <Text className="text-[#735477] text-sm leading-6 mt-4">
                If you have any questions or would like to place a new order, please don&apos;t hesitate to contact us.
              </Text>

              <Section className="text-center my-8">
                <Button
                  href={`${process.env.NEXT_PUBLIC_APP_URL}/products`}
                  className="bg-[#F7B7C3] text-[#4A2E4F] font-bold px-8 py-3 rounded-full text-sm no-underline"
                >
                  Continue Shopping
                </Button>
              </Section>
            </Section>
            <Section className="bg-[#FFECEE] px-8 py-4">
              <Text className="text-[#735477] text-xs text-center m-0">
                Need help? Contact us at {brand.contact.email}
              </Text>
              <Text className="text-[#735477] text-xs text-center m-0">
                © {new Date().getFullYear()} {brand.name}
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}

export default OrderCancelledEmail
