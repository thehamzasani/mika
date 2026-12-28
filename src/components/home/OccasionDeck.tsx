'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'

interface OccasionDeckItem {
  id: string
  name: string
  slug: string
  description: string | null
}

interface OccasionDeckProps {
  occasions: OccasionDeckItem[]
}

interface CardTheme {
  image: string
  imagePosition: string
  tagline: string
  card: string
  title: string
  body: string
  button: string
}

const CARD_THEMES: Record<string, CardTheme> = {
  eid: {
    image: '/images/shopBySectionImages/eid_occasion_frock/screen.jpeg',
    imagePosition: '50% 45%',
    tagline: 'Velvet & gold-trimmed heirloom frocks',
    card: 'bg-butter-tint',
    title: 'text-butter-foreground',
    body: 'text-butter-foreground',
    button: 'bg-butter text-butter-foreground',
  },
  birthday: {
    image: '/images/shopBySectionImages/birthday_occasion_frock/screen.jpeg',
    imagePosition: '50% 42%',
    tagline: 'Tulle, satin ribbons & party twirls',
    card: 'bg-blush-tint',
    title: 'text-plum',
    body: 'text-plum',
    button: 'bg-blush text-plum',
  },
  wedding: {
    image: '/images/shopBySectionImages/wedding_occasion_frock/screen.jpeg',
    imagePosition: '50% 44%',
    tagline: 'Heirloom lace & organza silhouettes',
    card: 'bg-[#F3E8FF]',
    title: 'text-plum',
    body: 'text-plum',
    button: 'bg-plum text-cream',
  },
  everyday: {
    image: '/images/shopBySectionImages/everyday_occasion_frock/screen.jpeg',
    imagePosition: '50% 38%',
    tagline: 'Breezy organic cotton for sunny play',
    card: 'bg-mint-tint',
    title: 'text-mint-foreground',
    body: 'text-mint-foreground',
    button: 'bg-mint text-mint-foreground',
  },
}

const FALLBACK_THEMES: Omit<CardTheme, 'tagline'>[] = [
  {
    image: '/images/shopBySectionImages/birthday_occasion_frock/screen.jpeg',
    imagePosition: '50% 42%',
    card: 'bg-blush-tint',
    title: 'text-plum',
    body: 'text-plum',
    button: 'bg-blush text-plum',
  },
  {
    image: '/images/shopBySectionImages/eid_occasion_frock/screen.jpeg',
    imagePosition: '50% 45%',
    card: 'bg-butter-tint',
    title: 'text-butter-foreground',
    body: 'text-butter-foreground',
    button: 'bg-butter text-butter-foreground',
  },
  {
    image: '/images/shopBySectionImages/wedding_occasion_frock/screen.jpeg',
    imagePosition: '50% 44%',
    card: 'bg-[#F3E8FF]',
    title: 'text-plum',
    body: 'text-plum',
    button: 'bg-plum text-cream',
  },
  {
    image: '/images/shopBySectionImages/everyday_occasion_frock/screen.jpeg',
    imagePosition: '50% 38%',
    card: 'bg-mint-tint',
    title: 'text-mint-foreground',
    body: 'text-mint-foreground',
    button: 'bg-mint text-mint-foreground',
  },
]

const STACK_STYLES = [
  { x: 0, y: 0, rotation: 0, scale: 1, zIndex: 40, opacity: 1 },
  { x: 12, y: 8, rotation: 3.5, scale: 0.96, zIndex: 30, opacity: 0.96 },
  { x: -10, y: 15, rotation: -3, scale: 0.92, zIndex: 20, opacity: 0.92 },
  { x: 6, y: 22, rotation: 2, scale: 0.88, zIndex: 10, opacity: 0.88 },
] as const

const DRAG_THRESHOLD = 65

function getCardTheme(
  occasion: OccasionDeckItem,
  index: number
): CardTheme {
  const known = CARD_THEMES[occasion.slug]
  if (known) return known

  const fallback = FALLBACK_THEMES[index % FALLBACK_THEMES.length]
  return {
    ...fallback,
    tagline:
      occasion.description ??
      `Frocks for every ${occasion.name.toLowerCase()} moment.`,
  }
}

/**
 * Mobile-only Shop by Occasion swipe deck, adapted from the
 * mobileHomePage.html design. Desktop keeps the standard grid in HomePage.
 */
export function OccasionDeck({ occasions }: OccasionDeckProps) {
  const total = occasions.length
  const [activeIndex, setActiveIndex] = useState(0)
  const [dragX, setDragX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [leaving, setLeaving] = useState(false)

  const dragRef = useRef({
    active: false,
    startX: 0,
    currentX: 0,
    pointerId: null as number | null,
  })
  const animatingRef = useRef(false)
  const timeoutRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (activeIndex >= total) setActiveIndex(0)
  }, [activeIndex, total])

  const stepDeck = useCallback(
    (delta: number) => {
      if (total <= 1 || animatingRef.current) return

      animatingRef.current = true
      setLeaving(true)
      setDragX(delta > 0 ? -260 : 260)

      timeoutRef.current = window.setTimeout(() => {
        setActiveIndex((prev) => (prev + delta + total) % total)
        setDragX(0)
        setLeaving(false)
        animatingRef.current = false
        timeoutRef.current = null
      }, 190)
    },
    [total]
  )

  // Advance the occasion cards automatically every 2 seconds.
  useEffect(() => {
    if (total <= 1) return

    const interval = window.setInterval(() => {
      if (!dragRef.current.active) {
        stepDeck(1)
      }
    }, 2000)

    return () => window.clearInterval(interval)
  }, [stepDeck, total])

  if (total === 0) return null

  function goToIndex(index: number) {
    if (animatingRef.current || index === activeIndex) return
    setDragX(0)
    setLeaving(false)
    setActiveIndex(index)
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (total <= 1 || animatingRef.current) return

    const target = event.target as HTMLElement
    if (target.closest('a, button')) return

    dragRef.current = {
      active: true,
      startX: event.clientX,
      currentX: 0,
      pointerId: event.pointerId,
    }
    setDragging(true)
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current.active) return

    const currentX = event.clientX - dragRef.current.startX
    dragRef.current.currentX = currentX
    setDragX(currentX)
  }

  function finishDrag(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current.active) return

    const currentX = dragRef.current.currentX
    dragRef.current.active = false
    dragRef.current.pointerId = null

    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    setDragging(false)

    if (Math.abs(currentX) > DRAG_THRESHOLD) {
      stepDeck(currentX < 0 ? 1 : -1)
    } else {
      setDragX(0)
    }
  }

  return (
    <div className="flex flex-col gap-4 overflow-x-clip">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-heading text-headline-md font-semibold text-plum">
          Shop by Occasion
        </h2>
        <span className="text-body-sm text-muted-foreground">Swipe card</span>
      </div>

      <div
        className="relative mx-auto h-[332px] w-full max-w-[320px] touch-pan-y select-none"
        role="region"
        aria-label="Occasion cards swipe deck"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        {occasions.map((occasion, index) => {
          const theme = getCardTheme(occasion, index)
          const position = (index - activeIndex + total) % total
          const stack =
            STACK_STYLES[Math.min(position, STACK_STYLES.length - 1)]
          const isTop = position === 0

          let transform = `translate3d(${stack.x}px, ${stack.y}px, 0) rotate(${stack.rotation}deg) scale(${stack.scale})`
          let opacity: number = stack.opacity
          let transition =
            'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease'

          if (isTop && dragX !== 0) {
            const rotation = Math.max(-14, Math.min(14, dragX * 0.06))
            const y = Math.abs(dragX) * 0.05
            const scale = dragging ? 1 : leaving ? 0.95 : 1

            transform = `translate3d(${dragX}px, ${y}px, 0) rotate(${rotation}deg) scale(${scale})`
            opacity = leaving ? 0 : 1
            transition = dragging
              ? 'none'
              : 'transform 240ms ease-in, opacity 240ms ease-in'
          }

          return (
            <article
              key={occasion.id}
              data-deck-card={index}
              aria-hidden={!isTop}
              className={`absolute inset-0 flex cursor-grab flex-col justify-between gap-2 rounded-[24px] border-2 border-white p-3.5 shadow-[0_12px_28px_rgba(74,46,79,0.12)] active:cursor-grabbing ${theme.card}`}
              style={{
                transform,
                opacity,
                zIndex: stack.zIndex,
                pointerEvents: isTop ? 'auto' : 'none',
                transition,
                willChange: 'transform, opacity',
              }}
            >
              <div className="relative h-44 w-full overflow-hidden rounded-2xl bg-white">
                <Image
                  src={theme.image}
                  alt={`${occasion.name} occasion frock`}
                  fill
                  sizes="320px"
                  draggable={false}
                  className="pointer-events-none object-cover"
                  style={{ objectPosition: theme.imagePosition }}
                />
              </div>

              <div className="flex flex-col gap-0.5 px-1">
                <h3
                  className={`font-heading text-headline-md font-semibold ${theme.title}`}
                >
                  {occasion.name}
                </h3>
                <p className={`text-body-md font-semibold ${theme.body}`}>
                  {theme.tagline}
                </p>
              </div>

              <Link
                href={`/products?occasion=${occasion.slug}`}
                tabIndex={isTop ? undefined : -1}
                className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-label-lg transition-colors duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 ${theme.button}`}
              >
                <span>Shop now</span>
                <ArrowRight className="size-[18px]" aria-hidden="true" />
              </Link>
            </article>
          )
        })}
      </div>

      {total > 1 && (
        <div className="flex items-center justify-center gap-5 pt-2">
          <button
            type="button"
            aria-label="Previous occasion card"
            onClick={() => stepDeck(-1)}
            className="inline-flex size-10 items-center justify-center rounded-full border border-outline-variant bg-white text-plum shadow-sm transition-colors hover:bg-blush-tint active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum"
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>

          <div
            className="flex items-center gap-2"
            role="tablist"
            aria-label="Occasion cards"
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
                  onClick={() => goToIndex(index)}
                  className={`h-2.5 rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 ${
                    isCurrent ? 'w-6 bg-plum' : 'w-2.5 bg-plum/25'
                  }`}
                />
              )
            })}
          </div>

          <button
            type="button"
            aria-label="Next occasion card"
            onClick={() => stepDeck(1)}
            className="inline-flex size-10 items-center justify-center rounded-full border border-outline-variant bg-white text-plum shadow-sm transition-colors hover:bg-blush-tint active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum"
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  )
}
