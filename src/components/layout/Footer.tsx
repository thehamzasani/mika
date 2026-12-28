// src/components/layout/Footer.tsx
import Link from 'next/link'
import { Flower2, MapPin, Mail, Banknote, Truck } from 'lucide-react'
import { brand } from '@/config/brand'
import { db } from '@/lib/db'

const shopLinks = [
  { label: 'New Arrivals', href: '/products?sort=newest' },
  { label: 'All Frocks', href: '/products' },
  { label: "Girls' Frocks", href: '/category/girls-frocks' },
  { label: 'Shop by Age', href: '/#shop-by-age' },
  { label: 'Shop by Occasion', href: '/#occasions' },
]

const helpLinks = [
  { label: 'Size Guide', href: '/size-guide' },
  { label: 'Fabric Care', href: '/fabric-care' },
  { label: 'Returns & Exchanges', href: '/returns' },
  { label: 'Contact Us', href: '/contact' },
]

async function getFreeThreshold(): Promise<number> {
  try {
    const settings = await db.deliverySettings.findFirst({
      select: { freeThreshold: true, freeEnabled: true },
    })
    if (!settings?.freeEnabled) return 0
    return Number(settings.freeThreshold)
  } catch {
    return 0
  }
}

export async function Footer() {
  const year = new Date().getFullYear()
  const freeThreshold = await getFreeThreshold()
  const email = brand.contact.email
  const address = brand.contact.address

  return (
    <footer className="bg-blush-tint pb-28 pt-12 md:pb-12">
      <div className="mx-auto max-w-container px-5 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="flex flex-col gap-3">
            <Link href="/" className="flex w-fit items-center gap-2">
              <span className="inline-flex size-9 items-center justify-center rounded-full bg-white text-plum">
                <Flower2 className="size-5" aria-hidden="true" />
              </span>
              <span className="font-heading text-title-md font-semibold text-plum">
                {brand.name}
              </span>
            </Link>
            <p className="max-w-xs text-body-md text-plum/80">
              {brand.description}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-plum">
                <Banknote className="size-3.5" aria-hidden="true" />
                Cash on Delivery
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 text-xs font-bold text-plum">
                <Truck className="size-3.5" aria-hidden="true" />
                Nationwide delivery
              </span>
            </div>
          </div>

          {/* Shop */}
          <div className="flex flex-col gap-3">
            <h3 className="font-sans text-title-sm font-bold text-plum">Shop</h3>
            <ul className="flex flex-col gap-2">
              {shopLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-body-md text-plum/80 transition-colors hover:text-rose-deep hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Care & Help */}
          <div className="flex flex-col gap-3">
            <h3 className="font-sans text-title-sm font-bold text-plum">
              Care &amp; Help
            </h3>
            <ul className="flex flex-col gap-2">
              {helpLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-body-md text-plum/80 transition-colors hover:text-rose-deep hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help card */}
          <div className="flex flex-col gap-3 rounded-2xl border border-rose-deep/15 bg-white p-5 shadow-soft">
            <h3 className="font-sans text-title-sm font-bold text-plum">
              Need sizing or gift help?
            </h3>
            <p className="text-body-md text-plum/80">
              Check the size chart on every frock, or write to us and we&apos;ll
              help you pick the right fit for her big day.
            </p>
            <ul className="flex flex-col gap-2 text-body-md text-plum/80">
              <li className="flex items-center gap-2">
                <Mail className="size-4 shrink-0 text-rose-deep" aria-hidden="true" />
                <a
                  href={`mailto:${email}`}
                  className="break-all hover:text-rose-deep hover:underline"
                >
                  {email}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="size-4 shrink-0 text-rose-deep" aria-hidden="true" />
                <span>{address}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center gap-3 border-t border-rose-deep/15 pt-4 text-center sm:flex-row sm:justify-between sm:text-left">
          <p className="text-body-sm text-plum/80">
            &copy; {year} {brand.name}. Crafted with love for little twirls.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-body-sm text-plum/80">
            <Link href="/terms" className="transition-colors hover:text-rose-deep">
              Terms
            </Link>
            <Link
              href="/privacy-policy"
              className="transition-colors hover:text-rose-deep"
            >
              Privacy Policy
            </Link>
            {freeThreshold > 0 && (
              <span>
                Free delivery over Rs.{' '}
                {freeThreshold.toLocaleString('en-PK')}
              </span>
            )}
          </div>
        </div>
      </div>
    </footer>
  )
}
