// src/components/layout/Footer.tsx
import Link from 'next/link'
import { MapPin, Phone, Mail, ShoppingBag } from 'lucide-react'

const categories = [
  { label: 'Laptops', href: '/category/laptops' },
  { label: 'Components', href: '/category/components' },
  { label: 'Peripherals', href: '/category/peripherals' },
  { label: 'Gaming', href: '/category/gaming-laptops' },
  { label: 'Processors', href: '/category/processors' },
  { label: 'Graphics Cards', href: '/category/graphics-cards' },
]

const customerService = [
  { label: 'FAQ', href: '/faq' },
  { label: 'Return Policy', href: '/return-policy' },
  { label: 'Track Order', href: '/track' },
  { label: 'Contact Us', href: '/contact' },
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms & Conditions', href: '/terms' },
]

function buildWaUrl(number: string): string {
  return 'https://wa.me/' + number + '?text=Hi%2C+I+need+help+with+my+order'
}

function buildTelUrl(phone: string): string {
  return 'tel:' + phone.replace(/\s+/g, '')
}

function buildMailUrl(email: string): string {
  return 'mailto:' + email
}

export function Footer() {
  const year = new Date().getFullYear()
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '923001234567'
  const address = process.env.NEXT_PUBLIC_STORE_ADDRESS ?? 'Lahore, Pakistan'
  const phone = process.env.NEXT_PUBLIC_STORE_PHONE ?? '+92 300 123 4567'
  const email = process.env.NEXT_PUBLIC_STORE_EMAIL ?? 'info@techbazaar.pk'

  const waUrl = buildWaUrl(whatsapp)
  const telUrl = buildTelUrl(phone)
  const mailUrl = buildMailUrl(email)

  return (
    <footer className="bg-brand text-white">
      <div className="max-w-screen-xl mx-auto px-4 lg:px-8 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">

          {/* About */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 bg-white/20 rounded flex items-center justify-center">
                <ShoppingBag className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-base">
                TechBazaar<span className="text-accent">.</span>PK
              </span>
            </div>
            <p className="text-white/70 text-xs leading-relaxed mb-3">
              Pakistan&apos;s trusted computer store. Quality products,
              competitive prices, and fast delivery nationwide.
            </p>
            <div className="flex gap-2 flex-wrap">
              {['COD', 'JazzCash', 'Easypaisa', 'HBL'].map((method) => (
                <span
                  key={method}
                  className="text-[9px] font-bold bg-white/15 px-1.5 py-0.5 rounded"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-sm font-bold mb-3">Categories</h3>
            <ul className="space-y-1.5">
              {categories.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-white/75 hover:text-white text-xs transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="text-sm font-bold mb-3">Customer Service</h3>
            <ul className="space-y-1.5">
              {customerService.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-white/75 hover:text-white text-xs transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold mb-3">Contact Us</h3>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 text-xs text-white/75">
                <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-white/50" />
                {address}
              </li>
              <li>
                <a
                  href={telUrl}
                  className="flex items-center gap-2 text-xs text-white/75 hover:text-white transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 flex-shrink-0 text-white/50" />
                  {phone}
                </a>
              </li>
              <li>
                <a
                  href={mailUrl}
                  className="flex items-center gap-2 text-xs text-white/75 hover:text-white transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 flex-shrink-0 text-white/50" />
                  {email}
                </a>
              </li>
              <li>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs bg-green-600 hover:bg-green-700 text-white px-2.5 py-1 rounded-sm transition-colors mt-1"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-3.5 h-3.5 fill-current"
                    aria-hidden="true"
                  >
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                  </svg>
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>

        </div>
      </div>

      {/* Bottom bar */}
      <div className="bg-brand-dark border-t border-white/10">
        <div className="max-w-screen-xl mx-auto px-4 lg:px-8 py-3 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-white/60 text-[10px]">
            &copy; {year} TechBazaar PK. All rights reserved.
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            {['Cash on Delivery', 'JazzCash', 'Easypaisa', 'Bank Transfer'].map((m) => (
              <span
                key={m}
                className="text-[9px] text-white/50 border border-white/20 rounded px-1.5 py-0.5"
              >
                {m}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}