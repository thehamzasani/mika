'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Sparkles,
} from 'lucide-react'
import {
  getOccasionCardTheme,
  type OccasionDeckItem,
} from './occasionThemes'

interface OccasionBannerProps {
  occasions: OccasionDeckItem[]
}

const ROTATION_MS = 5000

/**
 * Desktop-only Shop by Occasion auto-rotating banner with a visible
 * rotation timer. Mirrors the imagery, colors and taglines of the mobile
 * swipe deck.
 */
export function OccasionBanner({ occasions }: OccasionBannerProps) {
  const total = occasions.length
  const [activeIndex, setActiveIndex] = useState(0)
  const [remainingMs, setRemainingMs] = useState(ROTATION_MS)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const remainingRef = useRef(ROTATION_MS)

  const paused = hovered || focused

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (activeIndex >= total) setActiveIndex(0)
  }, [activeIndex, total])

  useEffect(() => {
    remainingRef.current = ROTATION_MS
    setRemainingMs(ROTATION_MS)
  }, [activeIndex])

  useEffect(() => {
    if (total <= 1 || paused || reducedMotion) return

    let last = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      const delta = now - last
      last = now

      const next = remainingRef.current - delta
      if (next <= 0) {
        remainingRef.current = ROTATION_MS
        setRemainingMs(ROTATION_MS)
        setActiveIndex((index) => (index + 1) % total)
      } else {
        remainingRef.current = next
        setRemainingMs(next)
      }
    }, 100)

    return () => window.clearInterval(id)
  }, [paused, reducedMotion, total])

  const goTo = useCallback(
    (index: number) => {
      if (total <= 1) return
      setActiveIndex(((index % total) + total) % total)
    },
    [total]
  )

  const themes = useMemo(
    () => occasions.map((occasion, index) => getOccasionCardTheme(occasion, index)),
    [occasions]
  )

  if (total === 0) return null

  const activeOccasion = occasions[activeIndex]
  const activeTheme = themes[activeIndex]
  const nextOccasion = occasions[(activeIndex + 1) % total]
  const progress = reducedMotion
    ? 100
    : Math.max(0, Math.min(100, (remainingMs / ROTATION_MS) * 100))
  const secondsLeft = Math.max(1, Math.ceil(remainingMs / 1000))

  return (
    <div className="flex flex-col gap-4">
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Shop by Occasion banner"
        tabIndex={0}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocusCapture={() => setFocused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) {
            setFocused(false)
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') {
            event.preventDefault()
            goTo(activeIndex - 1)
          } else if (event.key === 'ArrowRight') {
            event.preventDefault()
            goTo(activeIndex + 1)
          }
        }}
        className="overflow-hidden rounded-[32px] border-2 border-white shadow-soft-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
      >
        <div
          key={activeOccasion.id}
          className={`grid animate-banner-in md:grid-cols-[1.05fr_0.95fr] ${activeTheme.card}`}
        >
          <div className="flex flex-col justify-between gap-8 p-7 md:min-h-[360px] lg:p-12 xl:p-14">
            <div>
              <span
                className={`inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-1.5 text-label-sm uppercase tracking-[0.16em] ${activeTheme.title}`}
              >
                <Sparkles className="size-3.5" aria-hidden="true" />
                Shop by Occasion
              </span>

              <div className="mt-5 flex flex-col gap-2.5">
                <h3
                  className={`font-heading text-[34px] font-semibold leading-[1.05] lg:text-[46px] xl:text-[54px] ${activeTheme.title}`}
                >
                  {activeOccasion.name}
                </h3>
                <p
                  className={`max-w-md text-body-md font-semibold lg:text-title-md ${activeTheme.body}`}
                >
                  {activeTheme.tagline}
                </p>
              </div>
            </div>

            <div>
              <Link
                href={`/products?occasion=${activeOccasion.slug}`}
                className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-7 py-3 text-label-lg transition-transform duration-150 hover:scale-[1.02] hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 focus-visible:ring-offset-white active:scale-95 ${activeTheme.button}`}
              >
                <span>Shop {activeOccasion.name}</span>
                <ArrowRight className="size-[18px]" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="relative min-h-[260px] overflow-hidden md:min-h-[360px]">
            <Image
              src={activeTheme.image}
              alt={`${activeOccasion.name} occasion frock`}
              fill
              sizes="(min-width: 1280px) 600px, 48vw"
              className="object-cover"
              style={{ objectPosition: activeTheme.imagePosition }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/5 via-transparent to-transparent"
            />
          </div>
        </div>
      </div>

      {total > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-4 px-1">
          <p
            className="flex items-center gap-2 text-body-sm text-plum/70"
            aria-hidden={reducedMotion}
          >
            <Clock className="size-4" aria-hidden="true" />
            {reducedMotion
              ? 'Use the arrows to browse occasions'
              : paused
                ? 'Timer paused'
                : `Up next: ${nextOccasion.name} in ${secondsLeft}s`}
          </p>

          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Previous occasion"
              onClick={() => goTo(activeIndex - 1)}
              className="inline-flex size-10 items-center justify-center rounded-full border border-outline-variant bg-white text-plum shadow-sm transition-colors hover:bg-blush-tint active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>

            <div
              className="flex items-center gap-2"
              role="tablist"
              aria-label="Occasion slides"
            >
              {occasions.map((occasion, index) => {
                const isCurrent = index === activeIndex
                return (
                  <button
                    key={occasion.id}
                    type="button"
                    role="tab"
                    aria-label={occasion.name}
                    aria-selected={isCurrent}
                    onClick={() => goTo(index)}
                    className={`relative h-2.5 overflow-hidden rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 ${
                      isCurrent
                        ? 'w-16 bg-plum/20'
                        : 'w-2.5 bg-plum/25 hover:bg-plum/40'
                    }`}
                  >
                    {isCurrent && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 rounded-full bg-plum transition-[width] duration-100 ease-linear"
                        style={{ width: `${progress}%` }}
                      />
                    )}
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              aria-label="Next occasion"
              onClick={() => goTo(activeIndex + 1)}
              className="inline-flex size-10 items-center justify-center rounded-full border border-outline-variant bg-white text-plum shadow-sm transition-colors hover:bg-blush-tint active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
