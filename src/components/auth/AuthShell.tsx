// src/components/auth/AuthShell.tsx
import Link from 'next/link'
import { Flower2 } from 'lucide-react'
import { brand } from '@/config/brand'

interface AuthShellProps {
  title: string
  subtitle?: string
  children: React.ReactNode
  footer?: React.ReactNode
}

/**
 * Mika-styled frame for sign in / register / forgot password screens.
 */
export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-cream px-4 py-10 sm:py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 size-64 rounded-full bg-blush-tint blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-0 size-72 rounded-full bg-mint-tint blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-md">
        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-rose-deep text-white shadow-soft">
              <Flower2 className="size-5" aria-hidden="true" />
            </span>
            <span className="font-display text-3xl font-semibold leading-none text-plum">
              {brand.name}
            </span>
          </Link>
          <h1 className="mt-5 font-display text-headline-lg text-plum">
            {title}
          </h1>
          {subtitle && (
            <p className="mx-auto mt-2 max-w-sm text-pretty text-body-md text-plum/70">
              {subtitle}
            </p>
          )}
        </div>

        <div className="mt-6 rounded-3xl border border-outline-variant bg-white p-6 shadow-soft sm:p-8">
          {children}
        </div>

        {footer && (
          <div className="mt-6 text-center text-body-md text-plum/75">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}

export const authInputClass =
  'w-full rounded-2xl border border-outline-variant bg-cream px-4 py-3 text-body-md text-plum placeholder:text-outline/80 transition-colors focus:border-rose-deep focus:bg-white focus:outline-none focus:ring-2 focus:ring-blush'

export const authErrorInputClass =
  'w-full rounded-2xl border border-status-error/60 bg-blush-tint px-4 py-3 text-body-md text-plum placeholder:text-outline/80 transition-colors focus:border-status-error focus:bg-white focus:outline-none focus:ring-2 focus:ring-blush'

export const authLabelClass =
  'mb-1.5 block text-label-sm font-bold text-plum'

export const authSubmitClass =
  'mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-rose-deep px-6 py-3.5 text-label-lg text-white shadow-sm transition-all duration-150 hover:bg-plum focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60'

export const authLinkClass =
  'font-bold text-rose-deep underline-offset-2 transition-colors hover:text-plum hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm'
