// src/components/shared/InfoPage.tsx
import Link from 'next/link'
import { WavyDivider } from './WavyDivider'

export interface InfoSection {
  heading: string
  body?: string[]
  bullets?: string[]
}

interface InfoPageProps {
  eyebrow?: string
  title: string
  intro?: string
  sections?: InfoSection[]
  children?: React.ReactNode
}

/**
 * Shared Mika layout for help / policy / info pages.
 */
export function InfoPage({
  eyebrow,
  title,
  intro,
  sections = [],
  children,
}: InfoPageProps) {
  return (
    <>
      <section className="mx-auto max-w-container px-5 pb-10 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-body-md text-plum/80"
        >
          <Link
            href="/"
            className="rounded-sm transition-colors hover:text-rose-deep hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Home
          </Link>
          <span aria-hidden="true" className="text-plum/50">
            /
          </span>
          <span className="font-semibold text-rose-deep" aria-current="page">
            {eyebrow ?? title}
          </span>
        </nav>

        <div className="mt-4 max-w-2xl">
          <h1 className="font-display text-display-lg-mobile font-semibold text-plum sm:text-[40px] sm:leading-tight">
            {title}
          </h1>
          {intro && (
            <p className="mt-3 text-pretty text-body-lg text-plum/80">{intro}</p>
          )}
        </div>

        <div className="mt-8 flex max-w-3xl flex-col gap-5">
          {sections.map((section) => (
            <section
              key={section.heading}
              className="rounded-2xl border border-outline-variant bg-white p-5 shadow-soft sm:p-7"
            >
              <h2 className="font-heading text-title-md font-semibold text-plum">
                {section.heading}
              </h2>
              {section.body?.map((paragraph, index) => (
                <p
                  key={index}
                  className="mt-2.5 text-pretty text-body-md leading-relaxed text-plum/85"
                >
                  {paragraph}
                </p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-5 text-body-md text-plum/85 marker:text-rose-deep">
                  {section.bullets.map((bullet, index) => (
                    <li key={index}>{bullet}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
          {children}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Link
            href="/products"
            className="inline-flex items-center justify-center rounded-full bg-rose-deep px-6 py-3 text-label-lg text-white shadow-sm transition-colors duration-150 hover:bg-plum focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream active:scale-95"
          >
            Browse frocks
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-white px-6 py-3 text-label-lg text-plum transition-colors hover:bg-blush-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Contact us
          </Link>
        </div>
      </section>

      <div className="bg-cream">
        <WavyDivider tone="blush" />
      </div>
    </>
  )
}
