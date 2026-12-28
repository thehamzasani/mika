// src/app/layout.tsx
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/layout/Providers'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  ),
  title: {
    template: '%s | TechBazaar PK',
    default:  'TechBazaar PK — Computer Store Pakistan',
  },
  description:
    'Pakistan\'s trusted online computer store. Buy laptops, gaming PCs, monitors, peripherals, and components. JazzCash, Easypaisa & COD available nationwide.',
  keywords: [
    'laptops pakistan',
    'buy laptop online pakistan',
    'gaming laptop pakistan',
    'computer store pakistan',
    'computer store lahore',
    'buy gpu pakistan',
    'graphics card pakistan',
    'gaming pc pakistan',
    'peripherals pakistan',
    'monitor pakistan',
    'mechanical keyboard pakistan',
    'wireless mouse pakistan',
    'ssd pakistan',
    'ram pakistan',
    'techbazaar',
    'tech store pakistan',
    'easypaisa shopping',
    'jazzcash shopping',
    'cod electronics pakistan',
  ],
  authors:  [{ name: 'TechBazaar PK' }],
  creator:  'TechBazaar PK',
  publisher: 'TechBazaar PK',
  robots: {
    index:  true,
    follow: true,
    googleBot: {
      index:           true,
      follow:          true,
      'max-image-preview': 'large',
      'max-snippet':       -1,
    },
  },
  openGraph: {
    type:        'website',
    locale:      'en_PK',
    url:          process.env.NEXT_PUBLIC_APP_URL,
    siteName:    'TechBazaar PK',
    title:       'TechBazaar PK — Computer Store Pakistan',
    description: 'Pakistan\'s trusted online computer store. Laptops, gaming PCs, monitors, peripherals & components.',
    images: [
      {
        url:    '/og-image.png',
        width:  1200,
        height: 630,
        alt:    'TechBazaar PK',
      },
    ],
  },
  twitter: {
    card:        'summary_large_image',
    title:       'TechBazaar PK — Computer Store Pakistan',
    description: 'Pakistan\'s trusted online computer store.',
    images:      ['/og-image.png'],
  },
  alternates: {
    canonical: process.env.NEXT_PUBLIC_APP_URL,
  },
  icons: {
    icon:    '/favicon.ico',
    apple:   '/apple-touch-icon.png',
    shortcut: '/favicon-16x16.png',
  },
  manifest: '/manifest.json',
  verification: {
    // Add Google Search Console verification code here when ready:
    // google: 'your-verification-code',
  },
}

// Organization JSON-LD
const orgJsonLd = {
  '@context': 'https://schema.org',
  '@type':    'Organization',
  name:       'TechBazaar PK',
  url:        process.env.NEXT_PUBLIC_APP_URL,
  logo:       `${process.env.NEXT_PUBLIC_APP_URL}/logo.png`,
  contactPoint: {
    '@type':           'ContactPoint',
    telephone:         process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '',
    contactType:       'customer service',
    areaServed:        'PK',
    availableLanguage: ['English', 'Urdu'],
  },
  address: {
    '@type':          'PostalAddress',
    addressCountry:   'PK',
    addressLocality:  process.env.NEXT_PUBLIC_STORE_ADDRESS ?? 'Pakistan',
  },
  sameAs: [],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
      </head>
      <body className="font-sans antialiased bg-surface-page text-gray-900 min-h-screen">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}