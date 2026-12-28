// src/components/layout/Navbar.tsx
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import {
  ShoppingBag,
  Heart,
  Search,
  User,
  LogOut,
  Package,
  ChevronDown,
  ShoppingCart,
} from 'lucide-react'
import { useUiStore } from '@/store/uiStore'
import { useCartStore } from '@/store/cartStore'
import { useCurrencyStore } from '@/store/currencyStore'
import { CurrencySelector } from './CurrencySelector'
import type { Category } from '@prisma/client'
import { SearchBar } from '../shared/SearchBar'

type CategoryWithChildren = Category & { children: Category[] }

interface NavbarProps {
  categories: CategoryWithChildren[]
}

export function Navbar({ categories }: NavbarProps) {
  const router = useRouter()
  const { data: session } = useSession()
  const openCart = useUiStore((s) => s.openCart)
  const itemCount = useCartStore((s) => s.itemCount())
  const selected = useCurrencyStore((s) => s.selected)

  const [searchQuery, setSearchQuery] = useState('')
  const [accountOpen, setAccountOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Use 0 until client-side hydration is complete — prevents mismatch
  const displayCount = mounted ? itemCount : 0

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const q = searchQuery.trim()
    if (!q) return
    router.push(`/search?q=${encodeURIComponent(q)}`)
    setSearchQuery('')
  }

  function handleSignOut() {
    setAccountOpen(false)
    signOut({ callbackUrl: '/' })
  }

  return (
    <header className="bg-white border-b border-surface-border sticky top-0 z-40">

      {/* ── DESKTOP (lg+) ─────────────────────────────────────────── */}
      <div className="max-w-screen-xl mx-auto px-4 lg:px-8 hidden lg:flex items-center h-13 gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-1.5 flex-shrink-0">
          <div className="w-8 h-8 bg-brand rounded flex items-center justify-center">
            <ShoppingBag className="w-4 h-4 text-white" />
          </div>
          <span className="text-base font-bold text-brand leading-none">
            SaniTraders
            <span className="text-accent">.</span>
            <span className="text-gray-400 font-normal text-sm">PK</span>
          </span>
        </Link>

        {/* Search bar */}
        {/* <form
          onSubmit={handleSearch}
          className="flex-1 flex border-2 border-brand rounded overflow-hidden"
        >
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs px-2.5 py-0 border-r border-brand bg-brand-muted text-brand font-semibold focus:outline-none"
            style={{ minWidth: 120 }}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            className="flex-1 px-3 py-2 text-sm focus:outline-none bg-white"
          />
          <button
            type="submit"
            className="bg-accent hover:bg-orange-600 text-white font-semibold text-sm px-4 transition-colors"
          >
            Search
          </button>
        </form> */}

         <div className="flex-1">
          <SearchBar placeholder="Search products..." />
        </div>

        {/* Right icons */}
        <div className="flex items-center gap-3 flex-shrink-0">
          {mounted && selected.code !== 'PKR' && (
            <span className="text-[10px] text-gray-400 hidden xl:block">
              1 {selected.code} = Rs.{' '}
              {Math.round(1 / selected.rate).toLocaleString('en-PK')}
            </span>
          )}

          <div className="flex items-center bg-brand rounded px-1 py-0.5">
            <CurrencySelector />
          </div>

          <Link
            href="/wishlist"
            className="relative p-1.5 text-gray-600 hover:text-brand transition-colors"
            aria-label="Wishlist"
          >
            <Heart className="w-5 h-5" />
          </Link>

          {/* Cart */}
          <button
            onClick={openCart}
            className="relative p-1.5 text-gray-600 hover:text-brand transition-colors"
            aria-label={`Cart, ${displayCount} items`}
          >
            <ShoppingCart className="w-5 h-5" />
            {displayCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center leading-none">
                {displayCount > 99 ? '99' : displayCount}
              </span>
            )}
          </button>

          {/* Account dropdown */}
          <div className="relative">
            <button
              onClick={() => setAccountOpen(!accountOpen)}
              className="flex items-center gap-1 text-gray-600 hover:text-brand text-sm transition-colors p-1.5"
              aria-expanded={accountOpen}
            >
              {session?.user?.image ? (
                <img
                  src={session.user.image}
                  alt=""
                  className="w-6 h-6 rounded-full"
                />
              ) : (
                <User className="w-5 h-5" />
              )}
              <span className="text-xs font-semibold hidden xl:block">
                {session?.user?.name?.split(' ')[0] ?? 'Account'}
              </span>
              <ChevronDown className="w-3 h-3" />
            </button>

            {accountOpen && (
              <div className="absolute top-full right-0 mt-1 bg-white border border-surface-border rounded shadow-lg z-50 min-w-[160px] py-1">
                {session?.user ? (
                  <>
                    <div className="px-3 py-2 border-b border-surface-border">
                      <p className="text-xs font-semibold text-gray-900 truncate">
                        {session.user.name}
                      </p>
                      <p className="text-[10px] text-gray-400 truncate">
                        {session.user.email}
                      </p>
                    </div>
                    <Link
                      href="/account"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-xs text-gray-700 hover:bg-brand-muted hover:text-brand transition-colors"
                    >
                      <User className="w-3.5 h-3.5" />
                      My Account
                    </Link>
                    <Link
                      href="/orders"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-xs text-gray-700 hover:bg-brand-muted hover:text-brand transition-colors"
                    >
                      <Package className="w-3.5 h-3.5" />
                      My Orders
                    </Link>
                    {session.user.role === 'ADMIN' && (
                      <Link
                        href="/admin"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs text-brand font-semibold hover:bg-brand-muted transition-colors"
                      >
                        Admin Panel
                      </Link>
                    )}
                    <div className="border-t border-surface-border mt-1">
                      <button
                        onClick={handleSignOut}
                        className="flex items-center gap-2 w-full px-3 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign out
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setAccountOpen(false)}
                      className="block px-3 py-2 text-xs text-gray-700 hover:bg-brand-muted hover:text-brand transition-colors font-semibold"
                    >
                      Sign in
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setAccountOpen(false)}
                      className="block px-3 py-2 text-xs text-brand hover:bg-brand-muted transition-colors"
                    >
                      Create account
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── TABLET (md only) ──────────────────────────────────────── */}
      <div className="max-w-screen-xl mx-auto px-4 hidden md:flex lg:hidden items-center h-13 gap-3">
        <Link href="/" className="flex items-center gap-1.5 flex-shrink-0">
          <div className="w-7 h-7 bg-brand rounded flex items-center justify-center">
            <ShoppingBag className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-bold text-brand">TechBazaar</span>
        </Link>

        {/* <form
          onSubmit={handleSearch}
          className="flex-1 flex border border-brand rounded overflow-hidden"
        >
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            className="flex-1 px-3 py-2 text-sm focus:outline-none bg-white"
          />
          <button
            type="submit"
            className="bg-brand hover:bg-brand-dark text-white px-3 transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>
        </form> */}

        <div className="flex-1">
          <SearchBar placeholder="Search products..." />
        </div>

        <div className="flex items-center gap-2">
          <Link href="/wishlist" className="p-1.5 text-gray-600 hover:text-brand" aria-label="Wishlist">
            <Heart className="w-5 h-5" />
          </Link>
          <button onClick={openCart} className="relative p-1.5 text-gray-600 hover:text-brand" aria-label="Cart">
            <ShoppingCart className="w-5 h-5" />
            {displayCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                {displayCount > 99 ? '99' : displayCount}
              </span>
            )}
          </button>
          {session?.user ? (
            <Link href="/account" className="flex items-center gap-1 text-xs text-gray-600 hover:text-brand p-1.5">
              <User className="w-4 h-4" />
              <span className="font-semibold">{session.user.name?.split(' ')[0]}</span>
            </Link>
          ) : (
            <Link href="/login" className="text-xs font-semibold text-brand px-2 py-1 border border-brand rounded-sm hover:bg-brand hover:text-white transition-colors">
              Login
            </Link>
          )}
        </div>
      </div>

      {/* ── MOBILE (< md) ─────────────────────────────────────────── */}
      <div className="md:hidden">
        <div className="flex items-center h-12 px-3 gap-2">
          <Link href="/" className="flex items-center gap-1.5 flex-1">
            <div className="w-7 h-7 bg-brand rounded flex items-center justify-center">
              <ShoppingBag className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-bold text-brand">
              TechBazaar<span className="text-accent">.</span>PK
            </span>
          </Link>

          <Link href="/wishlist" className="p-2 text-gray-600" aria-label="Wishlist">
            <Heart className="w-5 h-5" />
          </Link>

          <button
            onClick={openCart}
            className="relative p-2 text-gray-600"
            aria-label="Cart"
          >
            <ShoppingCart className="w-5 h-5" />
            {displayCount > 0 && (
              <span className="absolute top-0.5 right-0.5 bg-red-500 text-white text-[8px] font-bold rounded-full w-3.5 h-3.5 flex items-center justify-center">
                {displayCount > 9 ? '9+' : displayCount}
              </span>
            )}
          </button>
        </div>

        {/* <form onSubmit={handleSearch} className="flex px-3 pb-2 gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            className="flex-1 border border-surface-border rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-brand"
          />
          <button type="submit" className="bg-brand text-white px-3 rounded-sm">
            <Search className="w-4 h-4" />
          </button>
        </form> */}

        <div className="px-3 pb-2">
          <SearchBar placeholder="Search products..." />
        </div>
      </div>

      {/* ── CATEGORY BAR (md+) ────────────────────────────────────── */}
      <div className="hidden md:flex bg-brand h-9 overflow-x-auto scrollbar-hide">
        <div className="flex items-center max-w-screen-xl mx-auto px-4 lg:px-8">
          <Link
            href="/products"
            className="px-3 h-9 flex items-center text-xs font-semibold text-white border-r border-white/20 hover:bg-white/10 whitespace-nowrap bg-white/10 flex-shrink-0"
          >
            All Categories
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="px-3 h-9 flex items-center text-xs text-white border-r border-white/20 hover:bg-white/10 whitespace-nowrap flex-shrink-0"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </div>
    </header>
  )
}