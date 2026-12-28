// src/components/shared/Pagination.tsx
'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PaginationProps {
  currentPage: number
  totalPages: number
}

/**
 * URL-driven page links that preserve the current query string.
 */
export function Pagination({ currentPage, totalPages }: PaginationProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  if (totalPages <= 1) return null

  function makePageUrl(page: number) {
    const params = new URLSearchParams(searchParams.toString())
    if (page > 1) params.set('page', String(page))
    else params.delete('page')
    const qs = params.toString()
    return qs ? `${pathname}?${qs}` : pathname
  }

  const pages: (number | 'ellipsis')[] = []
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i)
  } else {
    pages.push(1)
    if (currentPage > 3) pages.push('ellipsis')
    for (
      let i = Math.max(2, currentPage - 1);
      i <= Math.min(totalPages - 1, currentPage + 1);
      i++
    ) {
      pages.push(i)
    }
    if (currentPage < totalPages - 2) pages.push('ellipsis')
    pages.push(totalPages)
  }

  const btnBase =
    'inline-flex size-9 items-center justify-center rounded-full border text-sm font-bold tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream'

  return (
    <nav
      aria-label="Pagination"
      className="mt-8 flex items-center justify-center gap-1.5 sm:mt-10"
    >
      {currentPage > 1 ? (
        <Link
          href={makePageUrl(currentPage - 1)}
          scroll={false}
          aria-label="Previous page"
          className={`${btnBase} border-outline-variant bg-white text-plum hover:bg-blush-tint`}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Link>
      ) : (
        <span
          aria-hidden="true"
          className={`${btnBase} cursor-not-allowed border-outline-variant/60 bg-white/50 text-outline`}
        >
          <ChevronLeft className="size-4" />
        </span>
      )}

      {pages.map((page, index) =>
        page === 'ellipsis' ? (
          <span
            key={`ellipsis-${index}`}
            className="px-1 text-sm font-bold text-outline"
            aria-hidden="true"
          >
            …
          </span>
        ) : (
          <Link
            key={page}
            href={makePageUrl(page)}
            scroll={false}
            aria-current={currentPage === page ? 'page' : undefined}
            className={`${btnBase} ${
              currentPage === page
                ? 'border-plum bg-plum text-cream'
                : 'border-outline-variant bg-white text-plum hover:bg-blush-tint'
            }`}
          >
            {page}
          </Link>
        )
      )}

      {currentPage < totalPages ? (
        <Link
          href={makePageUrl(currentPage + 1)}
          scroll={false}
          aria-label="Next page"
          className={`${btnBase} border-outline-variant bg-white text-plum hover:bg-blush-tint`}
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      ) : (
        <span
          aria-hidden="true"
          className={`${btnBase} cursor-not-allowed border-outline-variant/60 bg-white/50 text-outline`}
        >
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  )
}
