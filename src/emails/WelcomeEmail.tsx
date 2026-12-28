// src/emails/WelcomeEmail.tsx
import {
  Body, Button, Container, Head, Heading, Hr, Html,
  Preview, Section, Text, Tailwind,
} from '@react-email/components'
import { brand } from '@/config/brand'

interface WelcomeEmailProps {
  name: string
  email: string
}

export function WelcomeEmail({ name, email }: WelcomeEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Welcome to {brand.name} — {brand.tagline}</Preview>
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
                Welcome, {name}! 🎉
              </Heading>
              <Text className="text-[#735477] text-sm leading-6">
                Thank you for creating an account at {brand.name}. We&apos;re excited to have you as part of our community.
              </Text>
              <Text className="text-[#735477] text-sm leading-6">
                Explore handcrafted children&apos;s frocks and dresses — made with breathable fabrics for every twirl, giggle and celebration. Delivered across Pakistan with Cash on Delivery available.
              </Text>
              <Section className="text-center my-8">
                <Button
                  href={`${process.env.NEXT_PUBLIC_APP_URL}/products`}
                  className="bg-[#F7B7C3] text-[#4A2E4F] font-bold px-8 py-3 rounded-full text-sm no-underline"
                >
                  Start Shopping
                </Button>
              </Section>
              <Hr className="border-[#F2DEE0]" />
              <Text className="text-[#8D6C91] text-xs">
                You registered with: {email}
              </Text>
              <Text className="text-[#8D6C91] text-xs">
                Need help? Email{' '}
                <a href={`mailto:${brand.contact.email}`} className="text-[#82505B]">
                  {brand.contact.email}
                </a>
              </Text>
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

export default WelcomeEmail
