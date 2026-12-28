// src/app/(auth)/forgot-password/page.tsx
'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react'
import {
  AuthShell,
  authErrorInputClass,
  authInputClass,
  authLabelClass,
  authLinkClass,
  authSubmitClass,
} from '@/components/auth/AuthShell'

const forgotSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
})

type ForgotFormData = z.infer<typeof forgotSchema>

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [submittedEmail, setSubmittedEmail] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotFormData>({
    resolver: zodResolver(forgotSchema),
  })

  async function onSubmit(data: ForgotFormData) {
    setIsLoading(true)
    setServerError(null)

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: data.email }),
      })

      const json = await res.json()

      if (!res.ok || !json.success) {
        setServerError(
          json.error ?? 'Failed to send reset email. Please try again.'
        )
        return
      }

      setSubmittedEmail(data.email)
      setIsSuccess(true)
    } catch {
      setServerError('Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your email and we’ll send you a link to set a new password."
      footer={
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-label-sm text-plum/75 transition-colors hover:text-rose-deep"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to sign in
        </Link>
      }
    >
      {isSuccess ? (
        <div className="flex flex-col items-center py-2 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-mint-tint text-mint-foreground">
            <CheckCircle2 className="size-7" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-heading text-title-md font-semibold text-plum">
            Check your inbox
          </h2>
          <p className="mt-2 text-body-md text-plum/70">
            We’ve sent a password reset link to:
          </p>
          <p className="mt-1 break-all text-body-md font-bold text-rose-deep">
            {submittedEmail}
          </p>
          <p className="mt-4 text-body-sm text-plum/55">
            The link expires in 1 hour. Check your spam folder if you don’t see
            it.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-white px-5 py-2.5 text-label-sm text-plum transition-colors hover:bg-blush-tint"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-2xl border border-status-error/30 bg-blush-tint px-4 py-3 text-body-sm text-status-error"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{serverError}</span>
            </div>
          )}

          <div>
            <label htmlFor="email" className={authLabelClass}>
              Email address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...register('email')}
              className={errors.email ? authErrorInputClass : authInputClass}
            />
            {errors.email && (
              <p className="mt-1.5 text-body-sm text-status-error">
                {errors.email.message}
              </p>
            )}
          </div>

          <button type="submit" disabled={isLoading} className={authSubmitClass}>
            {isLoading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            {isLoading ? 'Sending…' : 'Send reset link'}
          </button>

          <p className="text-center text-body-sm text-plum/60">
            Remembered it?{' '}
            <Link href="/login" className={authLinkClass}>
              Sign in instead
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  )
}
