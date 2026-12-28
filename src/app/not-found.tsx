// src/app/not-found.tsx
import Link from 'next/link'
import { ShoppingCart, Home, Package, Search } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-surface-page flex flex-col items-center justify-center px-4 pb-16 md:pb-0">
      <div className="w-full max-w-md text-center">

        {/* Logo */}
        <Link href="/" className="inline-flex items-center gap-2 mb-8">
          <div className="w-9 h-9 bg-brand rounded flex items-center justify-center">
            <ShoppingCart className="w-5 h-5 text-white" />
          </div>
          <div className="text-left">
            <p className="text-base font-bold text-brand leading-none">TechBazaar</p>
            <p className="text-[10px] text-gray-400">Pakistan&apos;s Computer Store</p>
          </div>
        </Link>

        {/* 404 illustration */}
        <div className="bg-white border border-surface-border rounded p-8 mb-6">
          <div className="text-7xl font-bold text-brand/10 mb-2 select-none">404</div>
          <div className="w-16 h-16 bg-brand-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-brand" />
          </div>
          <h1 className="text-lg font-bold text-gray-900 mb-2">
            Page Not Found
          </h1>
          <p className="text-sm text-gray-500 leading-relaxed">
            Sorry, we couldn&apos;t find the page you were looking for.
            It may have been moved or the link might be incorrect.
          </p>
        </div>

        {/* Search bar */}
        <div className="bg-white border border-surface-border rounded p-4 mb-4">
          <p className="text-xs font-semibold text-gray-600 mb-2 text-left">
            Search for products
          </p>
          <form
            action="/search"
            method="get"
            className="flex gap-2"
          >
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                name="q"
                placeholder="Laptops, monitors, keyboards..."
                className="w-full pl-8 pr-3 py-2 text-sm border border-surface-border rounded-sm focus:outline-none focus:border-brand"
              />
            </div>
            <button
              type="submit"
              className="bg-brand text-white text-sm font-semibold px-4 py-2 rounded-sm hover:bg-brand-dark transition-colors"
            >
              Search
            </button>
          </form>
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-2 gap-2">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 bg-white border border-surface-border rounded p-3 text-sm font-semibold text-gray-700 hover:border-brand hover:text-brand transition-colors"
          >
            <Home className="w-4 h-4" />
            Go Home
          </Link>
          <Link
            href="/products"
            className="flex items-center justify-center gap-2 bg-brand text-white rounded p-3 text-sm font-semibold hover:bg-brand-dark transition-colors"
          >
            <Package className="w-4 h-4" />
            Browse Products
          </Link>
        </div>

        <p className="text-xs text-gray-400 mt-6">
          Need help?{' '}
          <a
            href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '923001234567'}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand hover:underline font-semibold"
          >
            Chat with us on WhatsApp
          </a>
        </p>
      </div>
    </div>
  )
}