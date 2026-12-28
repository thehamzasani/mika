// src/app/(auth)/register/page.tsx
'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react'
import {
  AuthShell,
  authErrorInputClass,
  authInputClass,
  authLabelClass,
  authLinkClass,
  authSubmitClass,
} from '@/components/auth/AuthShell'

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(60),
    email: z.string().email('Please enter a valid email address'),
    phone: z
      .string()
      .regex(/^03[0-9]{9}$/, 'Phone must be in format 03XXXXXXXXX (11 digits)'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Must contain at least one number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

type RegisterFormData = z.infer<typeof registerSchema>

export default function RegisterPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  })

  async function onSubmit(data: RegisterFormData) {
    setIsLoading(true)
    setServerError(null)

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          phone: data.phone,
          password: data.password,
        }),
      })

      const json = await res.json()

      if (!res.ok || !json.success) {
        setServerError(json.error ?? 'Registration failed. Please try again.')
        return
      }

      // Auto-login after registration
      const result = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      })

      if (result?.error) {
        // Account created but auto-login failed — redirect to login
        router.push('/login?registered=true')
        return
      }

      router.push('/')
      router.refresh()
    } catch {
      setServerError('Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Save your addresses, follow your orders and check out faster next time. You can always check out as a guest too."
      footer={
        <>
          Already have an account?{' '}
          <Link href="/login" className={authLinkClass}>
            Sign in
          </Link>
        </>
      }
    >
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
          <label htmlFor="name" className={authLabelClass}>
            Full name
          </label>
          <input
            id="name"
            type="text"
            autoComplete="name"
            placeholder="Ayesha Khan"
            {...register('name')}
            className={errors.name ? authErrorInputClass : authInputClass}
          />
          {errors.name && (
            <p className="mt-1.5 text-body-sm text-status-error">
              {errors.name.message}
            </p>
          )}
        </div>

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

        <div>
          <label htmlFor="phone" className={authLabelClass}>
            Mobile number{' '}
            <span className="font-normal text-plum/50">(for COD orders)</span>
          </label>
          <input
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder="03001234567"
            {...register('phone')}
            className={errors.phone ? authErrorInputClass : authInputClass}
          />
          {errors.phone ? (
            <p className="mt-1.5 text-body-sm text-status-error">
              {errors.phone.message}
            </p>
          ) : (
            <p className="mt-1.5 text-body-sm text-plum/55">
              Format: 03XXXXXXXXX
            </p>
          )}
        </div>

        <div>
          <label htmlFor="password" className={authLabelClass}>
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Min 8 chars, 1 uppercase, 1 number"
              {...register('password')}
              className={`${errors.password ? authErrorInputClass : authInputClass} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-outline transition-colors hover:bg-blush-tint hover:text-plum focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              tabIndex={-1}
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1.5 text-body-sm text-status-error">
              {errors.password.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="confirmPassword" className={authLabelClass}>
            Confirm password
          </label>
          <div className="relative">
            <input
              id="confirmPassword"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Repeat your password"
              {...register('confirmPassword')}
              className={`${errors.confirmPassword ? authErrorInputClass : authInputClass} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-outline transition-colors hover:bg-blush-tint hover:text-plum focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={showConfirm ? 'Hide password' : 'Show password'}
              tabIndex={-1}
            >
              {showConfirm ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="mt-1.5 text-body-sm text-status-error">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <button type="submit" disabled={isLoading} className={authSubmitClass}>
          {isLoading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {isLoading ? 'Creating account…' : 'Create account'}
        </button>

        <p className="text-center text-body-sm leading-relaxed text-plum/55">
          By creating an account you agree to our{' '}
          <Link href="/terms" className={authLinkClass}>
            Terms of Use
          </Link>{' '}
          and{' '}
          <Link href="/privacy-policy" className={authLinkClass}>
            Privacy Policy
          </Link>
          .
        </p>
      </form>
    </AuthShell>
  )
}
