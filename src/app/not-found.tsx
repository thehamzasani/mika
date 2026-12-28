// src/app/not-found.tsx
import Link from 'next/link'
import { ShoppingBag, Home, Package, Search } from 'lucide-react'
import { brand } from '@/config/brand'

export default function NotFound() {
  const whatsapp = brand.contact.whatsapp

  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center px-5 pb-16 md:pb-0">
      <div className="w-full max-w-md text-center">
        {/* Logo */}
        <Link href="/" className="inline-flex items-center gap-2.5 mb-8">
          <div className="flex size-10 items-center justify-center rounded-full bg-blush text-plum">
            <ShoppingBag className="size-5" />
          </div>
          <div className="text-left">
            <p className="font-heading text-xl font-semibold leading-none text-plum">
              {brand.name}
            </p>
            <p className="text-[11px] font-semibold text-muted-foreground">
              {brand.tagline}
            </p>
          </div>
        </Link>

        {/* 404 illustration */}
        <div className="mb-5 rounded-xl border border-outline-variant/70 bg-white p-8 shadow-soft">
          <div className="mb-2 select-none font-heading text-7xl font-semibold text-blush">
            404
          </div>
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-blush-tint">
            <Package className="size-8 text-rose-deep" />
          </div>
          <h1 className="mb-2 font-heading text-xl font-semibold text-plum">
            Page Not Found
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Sorry, we couldn&apos;t find the page you were looking for.
            It may have been moved or the link might be incorrect.
          </p>
        </div>

        {/* Search bar */}
        <div className="mb-4 rounded-xl border border-outline-variant/70 bg-white p-4 shadow-soft">
          <p className="mb-2 text-left text-xs font-bold text-plum">
            Search for products
          </p>
          <form action="/search" method="get" className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-outline" />
              <input
                type="text"
                name="q"
                placeholder="Frocks, party dresses, accessories..."
                className="h-11 w-full rounded-full border border-outline-variant bg-cream pl-9 pr-4 text-sm text-plum placeholder:text-outline focus:border-rose-deep focus:outline-none focus:ring-2 focus:ring-blush"
              />
            </div>
            <button
              type="submit"
              className="h-11 rounded-full bg-blush px-5 text-sm font-bold text-plum shadow-soft transition-colors hover:bg-blush/90 active:scale-[0.98]"
            >
              Search
            </button>
          </form>
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-2 gap-2">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 rounded-full border-2 border-plum/15 bg-white p-3 text-sm font-bold text-plum transition-colors hover:bg-blush-tint"
          >
            <Home className="size-4" />
            Go Home
          </Link>
          <Link
            href="/products"
            className="flex items-center justify-center gap-2 rounded-full bg-blush p-3 text-sm font-bold text-plum shadow-soft transition-colors hover:bg-blush/90"
          >
            <Package className="size-4" />
            Browse Products
          </Link>
        </div>

        {whatsapp && (
          <p className="mt-6 text-xs text-muted-foreground">
            Need help?{' '}
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-rose-deep hover:underline"
            >
              Chat with us on WhatsApp
            </a>
          </p>
        )}
      </div>
    </div>
  )
}
