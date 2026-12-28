// src/emails/BankTransferInstructionsEmail.tsx
import {
  Body, Button, Container, Head, Heading, Hr, Html,
  Preview, Section, Text, Tailwind, Row, Column,
} from '@react-email/components'

interface BankTransferInstructionsEmailProps {
  orderNumber: string
  orderId: string
  total: number
  customerName: string
  bankDetails: {
    accountTitle: string
    accountNumber: string
    iban: string
    branchCode: string
    branchName: string
  }
}

function formatPKR(amount: number) {
  return `Rs. ${Math.round(amount).toLocaleString('en-PK')}`
}

export function BankTransferInstructionsEmail({
  orderNumber,
  orderId,
  total,
  customerName,
  bankDetails,
}: BankTransferInstructionsEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Bank Transfer Instructions for Order {orderNumber} — TechBazaar PK</Preview>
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
                Bank Transfer Instructions
              </Heading>
              <Text className="text-gray-600 text-sm leading-6">
                Hi {customerName}, thank you for your order! Please complete your payment using the bank details below.
              </Text>

              {/* Amount to transfer - highlighted */}
              <Section className="bg-[#1557a0] rounded p-4 my-4 text-center">
                <Text className="text-white text-xs m-0 mb-1">Transfer exactly this amount:</Text>
                <Text className="text-white text-2xl font-bold m-0">{formatPKR(total)}</Text>
                <Text className="text-white/70 text-xs m-0 mt-1">Order Reference: {orderNumber}</Text>
              </Section>

              {/* Bank Details */}
              <Heading className="text-gray-900 text-sm font-semibold mt-6 mb-3">
                HBL Bank Account Details
              </Heading>
              <Section className="bg-gray-50 rounded p-4">
                <Row className="mb-2">
                  <Column className="w-2/5">
                    <Text className="text-gray-500 text-xs m-0">Account Title</Text>
                  </Column>
                  <Column className="w-3/5">
                    <Text className="text-gray-900 text-xs font-semibold m-0">{bankDetails.accountTitle}</Text>
                  </Column>
                </Row>
                <Row className="mb-2">
                  <Column className="w-2/5">
                    <Text className="text-gray-500 text-xs m-0">Account Number</Text>
                  </Column>
                  <Column className="w-3/5">
                    <Text className="text-gray-900 text-xs font-semibold m-0 font-mono">{bankDetails.accountNumber}</Text>
                  </Column>
                </Row>
                <Row className="mb-2">
                  <Column className="w-2/5">
                    <Text className="text-gray-500 text-xs m-0">IBAN</Text>
                  </Column>
                  <Column className="w-3/5">
                    <Text className="text-gray-900 text-xs font-semibold m-0 font-mono">{bankDetails.iban}</Text>
                  </Column>
                </Row>
                <Row className="mb-2">
                  <Column className="w-2/5">
                    <Text className="text-gray-500 text-xs m-0">Branch Code</Text>
                  </Column>
                  <Column className="w-3/5">
                    <Text className="text-gray-900 text-xs font-semibold m-0">{bankDetails.branchCode}</Text>
                  </Column>
                </Row>
                <Row>
                  <Column className="w-2/5">
                    <Text className="text-gray-500 text-xs m-0">Branch Name</Text>
                  </Column>
                  <Column className="w-3/5">
                    <Text className="text-gray-900 text-xs font-semibold m-0">{bankDetails.branchName}</Text>
                  </Column>
                </Row>
              </Section>

              {/* Steps */}
              <Heading className="text-gray-900 text-sm font-semibold mt-6 mb-3">
                Next Steps
              </Heading>
              <Section>
                <Text className="text-gray-600 text-xs m-0 mb-2">
                  <strong>1.</strong> Transfer exactly <strong>{formatPKR(total)}</strong> to the account above.
                </Text>
                <Text className="text-gray-600 text-xs m-0 mb-2">
                  <strong>2.</strong> Use <strong>{orderNumber}</strong> as the transfer reference/remarks.
                </Text>
                <Text className="text-gray-600 text-xs m-0 mb-2">
                  <strong>3.</strong> Take a screenshot or photo of your payment receipt.
                </Text>
                <Text className="text-gray-600 text-xs m-0">
                  <strong>4.</strong> Upload the proof in your order details page (button below).
                </Text>
              </Section>

              <Section className="bg-yellow-50 border border-yellow-200 rounded p-3 my-4">
                <Text className="text-yellow-800 text-xs m-0">
                  ⚠️ Your order will only be processed after we verify your payment proof. Please upload it within 24 hours.
                </Text>
              </Section>

              <Section className="text-center my-6">
                <Button
                  href={`${process.env.NEXT_PUBLIC_APP_URL}/orders/${orderId}`}
                  className="bg-[#1557a0] text-white font-semibold px-8 py-3 rounded text-sm no-underline"
                >
                  Upload Payment Proof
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

export default BankTransferInstructionsEmail