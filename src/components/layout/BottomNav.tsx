// src/components/layout/BottomNav.tsx
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, ShoppingCart, Heart, User } from 'lucide-react'
import { useCartStore } from '@/store/cartStore'
import { useUiStore } from '@/store/uiStore'

const navItems = [
  { label: 'Home', href: '/', icon: Home },
  { label: 'Search', href: '/search', icon: Search },
  { label: 'Cart', href: '#cart', icon: ShoppingCart, isCart: true },
  { label: 'Wishlist', href: '/wishlist', icon: Heart },
  { label: 'Account', href: '/account', icon: User },
]

export function BottomNav() {
  const pathname = usePathname()
  const itemCount = useCartStore((s) => s.itemCount())
  const openCart = useUiStore((s) => s.openCart)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const displayCount = mounted ? itemCount : 0

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white border-t border-surface-border h-14">
      <div className="flex items-stretch h-full">
        {navItems.map((item) => {
          const isActive =
            !item.isCart &&
            (item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href))

          if (item.isCart) {
            return (
              <button
                key="cart"
                onClick={openCart}
                className="flex-1 flex flex-col items-center justify-center gap-0.5 text-gray-500 hover:text-brand transition-colors relative"
                aria-label={`Cart, ${displayCount} items`}
              >
                <div className="relative">
                  <ShoppingCart className="w-5 h-5" />
                  {displayCount > 0 && (
                    <span className="absolute -top-0.5 -right-2.5 bg-red-500 text-white text-[8px] font-bold rounded-full w-3.5 h-3.5 flex items-center justify-center leading-none">
                      {displayCount > 9 ? '9+' : displayCount}
                    </span>
                  )}
                </div>
                <span className="text-[9px] leading-none">Cart</span>
              </button>
            )
          }

          const Icon = item.icon

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors ${
                isActive ? 'text-brand' : 'text-gray-500 hover:text-brand'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[9px] leading-none">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}