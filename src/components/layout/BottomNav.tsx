// src/components/layout/BottomNav.tsx
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, ShoppingBag, User, Flower2 } from 'lucide-react'
import { useCartStore } from '@/store/cartStore'

const NAV_ITEMS = [
  { label: 'Home', href: '/', icon: Home },
  { label: 'Shop', href: '/products', icon: Flower2 },
  { label: 'Search', href: '/search', icon: Search },
  { label: 'Bag', href: '/bag', icon: ShoppingBag, isBag: true },
  { label: 'Account', href: '/account', icon: User },
]

export function BottomNav() {
  const pathname = usePathname()
  const itemCount = useCartStore((s) => s.itemCount())
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const displayCount = mounted ? itemCount : 0

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-outline-variant bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_20px_rgba(74,46,79,0.06)] backdrop-blur md:hidden"
    >
      <div className="flex h-16 items-stretch">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === '/'
              ? pathname === '/'
              : pathname === item.href || pathname.startsWith(`${item.href}/`)
          const Icon = item.icon

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              className="flex flex-1 flex-col items-center justify-center gap-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
            >
              <span
                className={`relative inline-flex items-center justify-center rounded-full px-4 py-1 transition-colors duration-150 ${
                  isActive
                    ? 'bg-blush-tint text-plum'
                    : 'text-outline'
                }`}
              >
                <Icon className="size-[18px]" aria-hidden="true" />
                {item.isBag && displayCount > 0 && (
                  <span className="absolute -right-0.5 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-plum px-1 text-[9px] font-bold leading-none text-cream tabular-nums">
                    {displayCount > 9 ? '9+' : displayCount}
                  </span>
                )}
              </span>
              <span
                className={`text-[10px] font-bold leading-none ${
                  isActive ? 'text-plum' : 'text-outline'
                }`}
              >
                {item.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
