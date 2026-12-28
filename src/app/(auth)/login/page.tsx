// src/app/(auth)/login/page.tsx
import { Suspense } from 'react'
import type { Metadata } from 'next'
import LoginForm from './LoginForm'

export const metadata: Metadata = {
  title: 'Sign In',
  description:
    'Sign in to your Mika account to track orders and save favourite frocks.',
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-cream">
          <div className="size-8 animate-spin rounded-full border-2 border-blush border-t-rose-deep" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  )
}
