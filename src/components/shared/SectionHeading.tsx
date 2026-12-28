// src/components/shared/SectionHeading.tsx
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SectionHeadingProps {
  title: string
  subtitle?: string
  actionLabel?: string
  actionHref?: string
  align?: 'left' | 'center'
  as?: 'h2' | 'h3'
  className?: string
}

/**
 * Reusable section heading in Mika's voice:
 * Fredoka title, optional subtitle, optional "View all" link.
 */
export function SectionHeading({
  title,
  subtitle,
  actionLabel,
  actionHref,
  align = 'left',
  as: Tag = 'h2',
  className,
}: SectionHeadingProps) {
  const centered = align === 'center'

  return (
    <div
      className={cn(
        'mb-5 flex flex-col gap-2 sm:mb-6',
        centered
          ? 'items-center text-center'
          : 'sm:flex-row sm:items-end sm:justify-between',
        className
      )}
    >
      <div className={cn('max-w-2xl', centered && 'mx-auto')}>
        <Tag className="font-heading text-headline-md font-semibold text-plum sm:text-headline-lg">
          {title}
        </Tag>
        {subtitle && (
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground sm:text-body-lg">
            {subtitle}
          </p>
        )}
      </div>

      {actionLabel &&
        (actionHref ? (
          <Link
            href={actionHref}
            className="group inline-flex w-fit items-center gap-1 rounded-full text-sm font-bold text-rose-deep transition-colors hover:text-plum focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {actionLabel}
            <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
        ) : (
          <span className="w-fit text-sm font-bold text-rose-deep">
            {actionLabel}
          </span>
        ))}
    </div>
  )
}
