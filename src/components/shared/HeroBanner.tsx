// src/components/shared/HeroBanner.tsx
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'

interface HeroSlide {
  tag:      string
  title:    string
  subtitle: string
  specs:    string[]
  ctaText:  string
  ctaLink:  string
  image:    string
  bgFrom:   string
  bgTo:     string
}

const SLIDES: HeroSlide[] = [
  {
    tag:      '🔥 New Arrival',
    title:    'ASUS ROG Strix G15\nGaming Laptop',
    subtitle: 'Dominate every game with RTX 4070 power and 165Hz QHD display',
    specs:    ['RTX 4070', '16GB DDR5', '1TB NVMe', '165Hz QHD'],
    ctaText:  'Shop Now',
    ctaLink:  '/products?category=laptops',
    image:    'https://placehold.co/600x500/1557a0/ffffff?text=ROG+Strix+G15',
    bgFrom:   '#0f3d7a',
    bgTo:     '#1557a0',
  },
  {
    tag:      '⚡ Best Seller',
    title:    'Dell UltraSharp 27"\n4K Monitor',
    subtitle: 'Experience stunning clarity with IPS panel and 99% sRGB color accuracy',
    specs:    ['4K UHD', 'IPS Panel', '99% sRGB', 'USB-C 90W'],
    ctaText:  'View Details',
    ctaLink:  '/products?category=monitors',
    image:    'https://placehold.co/600x500/0f3d7a/ffffff?text=Dell+UltraSharp',
    bgFrom:   '#1557a0',
    bgTo:     '#1e40af',
  },
  {
    tag:      '💡 Staff Pick',
    title:    'Logitech MX Master 3S\nWireless Mouse',
    subtitle: 'Work smarter with near-silent clicks and ultra-fast MagSpeed scrolling',
    specs:    ['8000 DPI', 'Bluetooth', '70-day Battery', 'Multi-device'],
    ctaText:  'Add to Cart',
    ctaLink:  '/products?category=peripherals',
    image:    'https://placehold.co/600x500/1e40af/ffffff?text=MX+Master+3S',
    bgFrom:   '#1e40af',
    bgTo:     '#2563eb',
  },
]

export function HeroBanner() {
  const [active, setActive]   = useState(0)
  const [paused, setPaused]   = useState(false)

  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length)
    }, 4000)
    return () => clearInterval(timer)
  }, [paused])

  const slide = SLIDES[active]

  return (
    <div
      className="relative overflow-hidden rounded-md min-h-[200px] sm:min-h-[260px] lg:min-h-[320px] select-none"
      style={{ background: `linear-gradient(135deg, ${slide.bgFrom} 0%, ${slide.bgTo} 100%)` }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Content grid */}
      <div className="flex items-center h-full min-h-[200px] sm:min-h-[260px] lg:min-h-[320px] px-6 sm:px-8 lg:px-10">
        {/* Left side */}
        <div className="flex-1 py-6 sm:py-8 lg:py-10 max-w-[55%] sm:max-w-[50%]">
          {/* Tag badge */}
          <span className="inline-block bg-accent text-white text-[10px] font-bold px-2 py-0.5 rounded-sm mb-3">
            {slide.tag}
          </span>

          {/* Title */}
          <h2 className="text-lg sm:text-xl lg:text-2xl xl:text-3xl font-bold text-white leading-tight mb-2 whitespace-pre-line">
            {slide.title}
          </h2>

          {/* Subtitle */}
          <p className="text-white/70 text-xs sm:text-sm leading-relaxed mb-3 hidden sm:block">
            {slide.subtitle}
          </p>

          {/* Spec chips */}
          <div className="hidden sm:flex flex-wrap gap-1.5 mb-4">
            {slide.specs.map((spec) => (
              <span
                key={spec}
                className="bg-white/15 text-white text-[10px] font-semibold px-2 py-0.5 rounded-sm border border-white/20"
              >
                {spec}
              </span>
            ))}
          </div>

          {/* CTA */}
          <Link
            href={slide.ctaLink}
            className="inline-flex items-center gap-1.5 bg-white text-brand font-bold text-xs sm:text-sm px-4 sm:px-5 py-2 sm:py-2.5 rounded hover:bg-brand-muted transition-colors"
          >
            {slide.ctaText}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Right side — product image */}
        <div className="w-[45%] sm:w-[50%] flex items-end justify-end h-full absolute right-0 bottom-0 hidden xs:block">
          <div className="relative w-full h-[200px] sm:h-[260px] lg:h-[320px]">
            <Image
              src={slide.image}
              alt={slide.title.replace('\n', ' ')}
              fill
              className="object-contain object-right-bottom p-4"
              priority
              sizes="(max-width: 640px) 0px, (max-width: 1024px) 45vw, 500px"
            />
          </div>
        </div>
      </div>

      {/* Dot navigation */}
      <div className="absolute bottom-3 left-6 sm:left-8 flex items-center gap-1.5">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => { setActive(i); setPaused(true) }}
            className={`rounded-full transition-all duration-300 ${
              i === active
                ? 'w-5 h-2 bg-accent'
                : 'w-2 h-2 bg-white/40 hover:bg-white/70'
            }`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  )
}