// src/app/(auth)/layout.tsx
import type { Metadata } from 'next'
import { brand } from '@/config/brand'

export const metadata: Metadata = {
  title: {
    template: brand.seo.titleTemplate,
    default: brand.name,
  },
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}