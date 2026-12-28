// src/emails/OrderConfirmationEmail.tsx
import {
  Body, Button, Container, Head, Heading, Hr, Html,
  Preview, Section, Text, Tailwind, Row, Column,
} from '@react-email/components'
import { brand } from '@/config/brand'

interface OrderItem {
  name: string
  sku: string
  quantity: number
  price: number
  total: number
  variantId?: string | null
}

interface ShippingAddress {
  fullName: string
  phone: string
  street: string
  city: string
  province: string
  postalCode?: string | null
  country: string
}

interface OrderConfirmationEmailProps {
  orderNumber: string
  orderId: string
  items: OrderItem[]
  subtotal: number
  discount: number
  shippingCost: number
  total: number
  shippingAddress: ShippingAddress
  paymentMethod: string
  estimatedDelivery?: string
  customerName: string
}

function formatPKR(amount: number) {
  return `Rs. ${Math.round(amount).toLocaleString('en-PK')}`
}

const PAYMENT_NOTES: Record<string, string> = {
  COD: 'Please have the exact amount ready at delivery. Our team will call you to confirm before dispatch.',
  JAZZCASH: 'Your JazzCash payment has been received. Your order is being processed.',
  EASYPAISA: 'Your Easypaisa payment has been received. Your order is being processed.',
  HBL_TRANSFER: 'Please upload your payment proof in your order details page. Your order will be processed after verification.',
}

export function OrderConfirmationEmail({
  orderNumber,
  orderId,
  items,
  subtotal,
  discount,
  shippingCost,
  total,
  shippingAddress,
  paymentMethod,
  estimatedDelivery,
  customerName,
}: OrderConfirmationEmailProps) {
  const paymentNote = PAYMENT_NOTES[paymentMethod] ?? ''

  return (
    <Html>
      <Head />
      <Preview>Order {orderNumber} confirmed — {brand.name}</Preview>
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
                Order Confirmed ✓
              </Heading>
              <Text className="text-[#735477] text-sm leading-6">
                Hi {customerName}, thank you for your order! We&apos;ve received your order and it&apos;s being processed.
              </Text>
              <Text className="text-[#8D6C91] text-xs">
                Order Number: <strong className="text-[#4A2E4F]">{orderNumber}</strong>
              </Text>
              {estimatedDelivery && (
                <Text className="text-[#8D6C91] text-xs">
                  Estimated Delivery: <strong className="text-[#4A2E4F]">{estimatedDelivery}</strong>
                </Text>
              )}

              {/* Payment Note */}
              {paymentNote && (
                <Section className="bg-[#FFEFCF] border border-[#FFE29A] rounded-[16px] p-4 my-4">
                  <Text className="text-[#3D2E00] text-xs m-0">{paymentNote}</Text>
                </Section>
              )}

              {/* Items */}
              <Heading className="text-[#4A2E4F] text-sm font-semibold mt-6 mb-3">
                Order Items
              </Heading>
              {items.map((item, i) => (
                <Row key={i} className="border-b border-[#F2DEE0] py-2">
                  <Column className="w-3/4">
                    <Text className="text-[#4A2E4F] text-xs font-semibold m-0">{item.name}</Text>
                    <Text className="text-[#8D6C91] text-xs m-0">SKU: {item.sku} · Qty: {item.quantity}</Text>
                  </Column>
                  <Column className="w-1/4 text-right">
                    <Text className="text-[#4A2E4F] text-xs font-semibold m-0">{formatPKR(item.total)}</Text>
                  </Column>
                </Row>
              ))}

              {/* Totals */}
              <Section className="mt-4">
                <Row>
                  <Column><Text className="text-[#8D6C91] text-xs m-0">Subtotal</Text></Column>
                  <Column className="text-right"><Text className="text-[#4A2E4F] text-xs m-0">{formatPKR(subtotal)}</Text></Column>
                </Row>
                {discount > 0 && (
                  <Row>
                    <Column><Text className="text-[#2D4D3F] text-xs m-0">Discount</Text></Column>
                    <Column className="text-right"><Text className="text-[#2D4D3F] text-xs m-0">-{formatPKR(discount)}</Text></Column>
                  </Row>
                )}
                <Row>
                  <Column><Text className="text-[#8D6C91] text-xs m-0">Shipping</Text></Column>
                  <Column className="text-right">
                    <Text className="text-[#4A2E4F] text-xs m-0">
                      {shippingCost === 0 ? <span className="text-[#2D4D3F]">FREE</span> : formatPKR(shippingCost)}
                    </Text>
                  </Column>
                </Row>
                <Hr className="border-[#F2DEE0]" />
                <Row>
                  <Column><Text className="text-[#4A2E4F] text-sm font-bold m-0">Total</Text></Column>
                  <Column className="text-right"><Text className="text-[#82505B] text-sm font-bold m-0">{formatPKR(total)}</Text></Column>
                </Row>
              </Section>

              {/* Shipping Address */}
              <Heading className="text-[#4A2E4F] text-sm font-semibold mt-6 mb-2">
                Shipping Address
              </Heading>
              <Section className="bg-[#FFECEE] rounded-[16px] p-4">
                <Text className="text-[#4A2E4F] text-xs m-0 font-semibold">{shippingAddress.fullName}</Text>
                <Text className="text-[#735477] text-xs m-0">{shippingAddress.street}</Text>
                <Text className="text-[#735477] text-xs m-0">
                  {shippingAddress.city}, {shippingAddress.province}
                  {shippingAddress.postalCode ? ` ${shippingAddress.postalCode}` : ''}
                </Text>
                <Text className="text-[#735477] text-xs m-0">{shippingAddress.country}</Text>
                <Text className="text-[#735477] text-xs m-0">Phone: {shippingAddress.phone}</Text>
              </Section>

              <Section className="text-center my-8">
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
                Questions? Contact us at {brand.contact.email}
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

export default OrderConfirmationEmail
