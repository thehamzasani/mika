// src/emails/BankTransferInstructionsEmail.tsx
import {
  Body, Button, Container, Head, Heading, Html,
  Preview, Section, Text, Tailwind, Row, Column,
} from '@react-email/components'
import { brand } from '@/config/brand'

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
      <Preview>Bank Transfer Instructions for Order {orderNumber} — {brand.name}</Preview>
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
                Bank Transfer Instructions
              </Heading>
              <Text className="text-[#735477] text-sm leading-6">
                Hi {customerName}, thank you for your order! Please complete your payment using the bank details below.
              </Text>

              {/* Amount to transfer - highlighted */}
              <Section className="bg-[#4A2E4F] rounded-[16px] p-4 my-4 text-center">
                <Text className="text-[#FFF9F3]/80 text-xs m-0 mb-1">Transfer exactly this amount:</Text>
                <Text className="text-[#FFF9F3] text-2xl font-bold m-0">{formatPKR(total)}</Text>
                <Text className="text-[#FFF9F3]/70 text-xs m-0 mt-1">Order Reference: {orderNumber}</Text>
              </Section>

              {/* Bank Details */}
              <Heading className="text-[#4A2E4F] text-sm font-semibold mt-6 mb-3">
                HBL Bank Account Details
              </Heading>
              <Section className="bg-[#FFECEE] rounded-[16px] p-4">
                <Row className="mb-2">
                  <Column className="w-2/5">
                    <Text className="text-[#8D6C91] text-xs m-0">Account Title</Text>
                  </Column>
                  <Column className="w-3/5">
                    <Text className="text-[#4A2E4F] text-xs font-semibold m-0">{bankDetails.accountTitle}</Text>
                  </Column>
                </Row>
                <Row className="mb-2">
                  <Column className="w-2/5">
                    <Text className="text-[#8D6C91] text-xs m-0">Account Number</Text>
                  </Column>
                  <Column className="w-3/5">
                    <Text className="text-[#4A2E4F] text-xs font-semibold m-0 font-mono">{bankDetails.accountNumber}</Text>
                  </Column>
                </Row>
                <Row className="mb-2">
                  <Column className="w-2/5">
                    <Text className="text-[#8D6C91] text-xs m-0">IBAN</Text>
                  </Column>
                  <Column className="w-3/5">
                    <Text className="text-[#4A2E4F] text-xs font-semibold m-0 font-mono">{bankDetails.iban}</Text>
                  </Column>
                </Row>
                <Row className="mb-2">
                  <Column className="w-2/5">
                    <Text className="text-[#8D6C91] text-xs m-0">Branch Code</Text>
                  </Column>
                  <Column className="w-3/5">
                    <Text className="text-[#4A2E4F] text-xs font-semibold m-0">{bankDetails.branchCode}</Text>
                  </Column>
                </Row>
                <Row>
                  <Column className="w-2/5">
                    <Text className="text-[#8D6C91] text-xs m-0">Branch Name</Text>
                  </Column>
                  <Column className="w-3/5">
                    <Text className="text-[#4A2E4F] text-xs font-semibold m-0">{bankDetails.branchName}</Text>
                  </Column>
                </Row>
              </Section>

              {/* Steps */}
              <Heading className="text-[#4A2E4F] text-sm font-semibold mt-6 mb-3">
                Next Steps
              </Heading>
              <Section>
                <Text className="text-[#735477] text-xs m-0 mb-2">
                  <strong>1.</strong> Transfer exactly <strong>{formatPKR(total)}</strong> to the account above.
                </Text>
                <Text className="text-[#735477] text-xs m-0 mb-2">
                  <strong>2.</strong> Use <strong>{orderNumber}</strong> as the transfer reference/remarks.
                </Text>
                <Text className="text-[#735477] text-xs m-0 mb-2">
                  <strong>3.</strong> Take a screenshot or photo of your payment receipt.
                </Text>
                <Text className="text-[#735477] text-xs m-0">
                  <strong>4.</strong> Upload the proof in your order details page (button below).
                </Text>
              </Section>

              <Section className="bg-[#FFEFCF] border border-[#FFE29A] rounded-[16px] p-3 my-4">
                <Text className="text-[#3D2E00] text-xs m-0">
                  ⚠️ Your order will only be processed after we verify your payment proof. Please upload it within 24 hours.
                </Text>
              </Section>

              <Section className="text-center my-6">
                <Button
                  href={`${process.env.NEXT_PUBLIC_APP_URL}/orders/${orderId}`}
                  className="bg-[#F7B7C3] text-[#4A2E4F] font-bold px-8 py-3 rounded-full text-sm no-underline"
                >
                  Upload Payment Proof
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

export default BankTransferInstructionsEmail
