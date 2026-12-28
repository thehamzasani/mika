// src/components/layout/Navbar.tsx
'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import {
  Search,
  X,
  Heart,
  ShoppingBag,
  User,
  LogOut,
  Package,
  ChevronDown,
  Flower2,
  LayoutDashboard,
} from 'lucide-react'
import { useCartStore } from '@/store/cartStore'
import { useWishlist } from '@/hooks/useWishlist'
import { SearchBar } from '../shared/SearchBar'
import { brand } from '@/config/brand'

const NAV_LINKS = [
  { label: 'New Arrivals', href: '/products?sort=newest' },
  { label: 'Frocks', href: '/products' },
  { label: 'Shop by Age', href: '/#shop-by-age' },
  { label: 'Occasions', href: '/#occasions' },
]

const iconButtonClass =
  'relative inline-flex size-10 items-center justify-center rounded-full border border-outline-variant bg-white text-plum transition-colors duration-150 hover:bg-blush-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream'

export function Navbar() {
  const { data: session } = useSession()
  const itemCount = useCartStore((s) => s.itemCount())
  const { count: wishlistCount } = useWishlist()

  const [searchOpen, setSearchOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const accountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        accountRef.current &&
        !accountRef.current.contains(e.target as Node)
      ) {
        setAccountOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  // Use 0 until client-side hydration completes — prevents badge mismatch
  const displayCount = mounted ? itemCount : 0
  const displayWishlist = mounted ? wishlistCount : 0

  function handleSignOut() {
    setAccountOpen(false)
    signOut({ callbackUrl: '/' })
  }

  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant bg-cream/95 backdrop-blur supports-[backdrop-filter]:bg-cream/90">
      <div className="mx-auto flex h-16 max-w-container items-center justify-between gap-3 px-5 sm:px-6 lg:gap-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          aria-label={`${brand.name} home`}
          className="flex shrink-0 items-center gap-2 rounded-full pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
        >
          <span className="inline-flex size-9 items-center justify-center rounded-full bg-blush text-plum sm:size-10">
            <Flower2 className="size-5" aria-hidden="true" />
          </span>
          <span className="font-heading text-title-md font-semibold text-plum">
            {brand.name}
          </span>
        </Link>

        {/* Desktop primary nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 lg:flex xl:gap-8"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="rounded-full px-2 py-1 text-label-lg text-plum transition-colors duration-150 hover:text-rose-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label={searchOpen ? 'Close search' : 'Search frocks'}
            aria-expanded={searchOpen}
            className={iconButtonClass}
          >
            {searchOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Search className="size-5" aria-hidden="true" />
            )}
          </button>

          <Link
            href="/wishlist"
            aria-label={`Wishlist${
              displayWishlist > 0 ? `, ${displayWishlist} items` : ''
            }`}
            className={iconButtonClass}
          >
            <Heart className="size-5" aria-hidden="true" />
            {displayWishlist > 0 && (
              <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-blush px-1 text-[10px] font-bold leading-none text-plum tabular-nums">
                {displayWishlist > 99 ? '99+' : displayWishlist}
              </span>
            )}
          </Link>

          <Link
            href="/bag"
            aria-label={`Shopping bag${displayCount > 0 ? `, ${displayCount} items` : ''}`}
            className={iconButtonClass}
          >
            <ShoppingBag className="size-5" aria-hidden="true" />
            {displayCount > 0 && (
              <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-plum px-1 text-[10px] font-bold leading-none text-cream tabular-nums">
                {displayCount > 99 ? '99+' : displayCount}
              </span>
            )}
          </Link>

          {/* Account menu — desktop */}
          <div ref={accountRef} className="relative hidden lg:block">
            <button
              type="button"
              onClick={() => setAccountOpen((v) => !v)}
              aria-expanded={accountOpen}
              aria-label="Account menu"
              className="inline-flex h-10 items-center gap-1 rounded-full border border-outline-variant bg-white px-3 text-plum transition-colors duration-150 hover:bg-blush-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
            >
              <User className="size-5" aria-hidden="true" />
              <ChevronDown className="size-3.5" aria-hidden="true" />
            </button>

            {accountOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-outline-variant bg-white p-1.5 shadow-soft-lg">
                {session?.user ? (
                  <>
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-bold text-plum">
                        {session.user.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {session.user.email}
                      </p>
                    </div>
                    <Link
                      href="/account"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-plum transition-colors hover:bg-blush-tint"
                    >
                      <User className="size-4" aria-hidden="true" />
                      My Account
                    </Link>
                    <Link
                      href="/orders"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-plum transition-colors hover:bg-blush-tint"
                    >
                      <Package className="size-4" aria-hidden="true" />
                      My Orders
                    </Link>
                    {session.user.role === 'ADMIN' && (
                      <Link
                        href="/admin"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-plum transition-colors hover:bg-blush-tint"
                      >
                        <LayoutDashboard className="size-4" aria-hidden="true" />
                        Admin Panel
                      </Link>
                    )}
                    <div className="my-1 border-t border-outline-variant" />
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-status-error transition-colors hover:bg-red-50"
                    >
                      <LogOut className="size-4" aria-hidden="true" />
                      Sign out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setAccountOpen(false)}
                      className="block rounded-xl px-3 py-2 text-sm font-bold text-plum transition-colors hover:bg-blush-tint"
                    >
                      Sign in
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setAccountOpen(false)}
                      className="block rounded-xl px-3 py-2 text-sm font-semibold text-plum transition-colors hover:bg-blush-tint"
                    >
                      Create account
                    </Link>
                    <p className="px-3 pb-1 pt-1 text-[11px] leading-snug text-muted-foreground">
                      Guest checkout is always available.
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expandable pill search */}
      {searchOpen && (
        <div className="mx-auto max-w-container px-5 pb-4 sm:px-6 lg:px-8">
          <SearchBar
            autoFocus
            placeholder="Search tulle frocks, smocked dresses..."
            onClose={() => setSearchOpen(false)}
            className="mx-auto max-w-xl"
          />
        </div>
      )}
    </header>
  )
}
