import type { Metadata } from 'next'
import '@fontsource-variable/fredoka'
import '@fontsource-variable/nunito'
import './globals.css'
import { Providers } from '@/components/layout/Providers'
import { brand } from '@/config/brand'

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  ),
  title: {
    template: brand.seo.titleTemplate,
    default: brand.seo.titleDefault,
  },
  description: brand.seo.description,
  keywords: [...brand.seo.keywords],
  authors: [{ name: brand.name }],
  creator: brand.name,
  publisher: brand.name,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_PK',
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: brand.name,
    title: brand.seo.titleDefault,
    description: brand.seo.description,
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: brand.name,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: brand.seo.titleDefault,
    description: brand.seo.description,
    images: ['/og-image.png'],
  },
  alternates: {
    canonical: process.env.NEXT_PUBLIC_APP_URL,
  },
  icons: {
    icon: '/favicon.ico',
  },
  verification: {
    // Add Google Search Console verification code here when ready:
    // google: 'your-verification-code',
  },
}

// Organization JSON-LD
const orgJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: brand.name,
  url: process.env.NEXT_PUBLIC_APP_URL,
  logo: `${process.env.NEXT_PUBLIC_APP_URL}/favicon.ico`,
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: brand.contact.phone,
    contactType: 'customer service',
    areaServed: 'PK',
    availableLanguage: ['English', 'Urdu'],
  },
  address: {
    '@type': 'PostalAddress',
    addressCountry: 'PK',
    addressLocality: brand.contact.address,
  },
  sameAs: [],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
      </head>
      <body className="font-sans antialiased bg-background text-foreground min-h-screen">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
