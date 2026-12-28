// src/emails/OrderConfirmationEmail.tsx
import {
  Body, Button, Container, Head, Heading, Hr, Html,
  Preview, Section, Text, Tailwind, Row, Column,
} from '@react-email/components'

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
      <Preview>Order {orderNumber} confirmed — TechBazaar PK</Preview>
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
                Order Confirmed ✓
              </Heading>
              <Text className="text-gray-600 text-sm leading-6">
                Hi {customerName}, thank you for your order! We've received your order and it's being processed.
              </Text>
              <Text className="text-gray-500 text-xs">
                Order Number: <strong className="text-gray-900">{orderNumber}</strong>
              </Text>
              {estimatedDelivery && (
                <Text className="text-gray-500 text-xs">
                  Estimated Delivery: <strong className="text-gray-900">{estimatedDelivery}</strong>
                </Text>
              )}

              {/* Payment Note */}
              {paymentNote && (
                <Section className="bg-yellow-50 border border-yellow-200 rounded p-4 my-4">
                  <Text className="text-yellow-800 text-xs m-0">{paymentNote}</Text>
                </Section>
              )}

              {/* Items */}
              <Heading className="text-gray-900 text-sm font-semibold mt-6 mb-3">
                Order Items
              </Heading>
              {items.map((item, i) => (
                <Row key={i} className="border-b border-gray-100 py-2">
                  <Column className="w-3/4">
                    <Text className="text-gray-900 text-xs font-semibold m-0">{item.name}</Text>
                    <Text className="text-gray-400 text-xs m-0">SKU: {item.sku} · Qty: {item.quantity}</Text>
                  </Column>
                  <Column className="w-1/4 text-right">
                    <Text className="text-gray-900 text-xs font-semibold m-0">{formatPKR(item.total)}</Text>
                  </Column>
                </Row>
              ))}

              {/* Totals */}
              <Section className="mt-4">
                <Row>
                  <Column><Text className="text-gray-500 text-xs m-0">Subtotal</Text></Column>
                  <Column className="text-right"><Text className="text-gray-900 text-xs m-0">{formatPKR(subtotal)}</Text></Column>
                </Row>
                {discount > 0 && (
                  <Row>
                    <Column><Text className="text-green-600 text-xs m-0">Discount</Text></Column>
                    <Column className="text-right"><Text className="text-green-600 text-xs m-0">-{formatPKR(discount)}</Text></Column>
                  </Row>
                )}
                <Row>
                  <Column><Text className="text-gray-500 text-xs m-0">Shipping</Text></Column>
                  <Column className="text-right">
                    <Text className="text-xs m-0">
                      {shippingCost === 0 ? <span className="text-green-600">FREE</span> : formatPKR(shippingCost)}
                    </Text>
                  </Column>
                </Row>
                <Hr className="border-gray-200" />
                <Row>
                  <Column><Text className="text-gray-900 text-sm font-bold m-0">Total</Text></Column>
                  <Column className="text-right"><Text className="text-[#1557a0] text-sm font-bold m-0">{formatPKR(total)}</Text></Column>
                </Row>
              </Section>

              {/* Shipping Address */}
              <Heading className="text-gray-900 text-sm font-semibold mt-6 mb-2">
                Shipping Address
              </Heading>
              <Section className="bg-gray-50 rounded p-4">
                <Text className="text-gray-700 text-xs m-0 font-semibold">{shippingAddress.fullName}</Text>
                <Text className="text-gray-600 text-xs m-0">{shippingAddress.street}</Text>
                <Text className="text-gray-600 text-xs m-0">
                  {shippingAddress.city}, {shippingAddress.province}
                  {shippingAddress.postalCode ? ` ${shippingAddress.postalCode}` : ''}
                </Text>
                <Text className="text-gray-600 text-xs m-0">{shippingAddress.country}</Text>
                <Text className="text-gray-600 text-xs m-0">Phone: {shippingAddress.phone}</Text>
              </Section>

              <Section className="text-center my-8">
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
                Questions? Contact us at {process.env.NEXT_PUBLIC_STORE_EMAIL}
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

export default OrderConfirmationEmail