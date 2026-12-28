// src/emails/WelcomeEmail.tsx
import {
  Body, Button, Container, Head, Heading, Hr, Html,
  Preview, Section, Text, Tailwind,
} from '@react-email/components'

interface WelcomeEmailProps {
  name: string
  email: string
}

export function WelcomeEmail({ name, email }: WelcomeEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Welcome to TechBazaar PK — Pakistan's trusted computer store</Preview>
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
                Welcome, {name}! 🎉
              </Heading>
              <Text className="text-gray-600 text-sm leading-6">
                Thank you for creating an account at TechBazaar PK. We're excited to have you as part of our community.
              </Text>
              <Text className="text-gray-600 text-sm leading-6">
                Explore thousands of computer products — laptops, components, peripherals, and more. All delivered across Pakistan with Cash on Delivery available.
              </Text>
              <Section className="text-center my-8">
                <Button
                  href={`${process.env.NEXT_PUBLIC_APP_URL}/products`}
                  className="bg-[#1557a0] text-white font-semibold px-8 py-3 rounded text-sm no-underline"
                >
                  Start Shopping
                </Button>
              </Section>
              <Hr className="border-gray-200" />
              <Text className="text-gray-500 text-xs">
                You registered with: {email}
              </Text>
              <Text className="text-gray-500 text-xs">
                Need help? WhatsApp us or email{' '}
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

export default WelcomeEmail