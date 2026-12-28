// src/config/brand.ts
// Single source of truth for Mika branding, contact details, SEO and
// store-wide identifiers. Update values here instead of hardcoding them
// across pages, components, emails or API routes.

export const brand = {
  name: 'Mika',
  tagline: 'Little Frocks, Big Smiles',
  description:
    "Handcrafted children's frocks and dresses made with breathable natural fabrics, stitched for every twirl, giggle and celebration.",

  // Store identity
  orderPrefix: 'MK-',

  // Storefront chrome
  announcementBar: {
    enabled: false,
  },

  // Persisted browser keys (cart, currency cookie, guest cart session cookie)
  storageKeys: {
    cart: 'mk-cart',
    currency: 'mk_currency',
    currencyPersist: 'mk-currency',
    session: 'mk_session_id',
  },

  currency: {
    code: 'PKR',
    symbol: 'Rs.',
    locale: 'en-PK',
  },

  // Contact details — update these with Mika's live details.
  contact: {
    email: 'hello@mika.pk',
    phone: '',
    whatsapp: '',
    address: 'Pakistan',
  },

  seo: {
    titleDefault: "Mika — Children's Frocks & Dresses",
    titleTemplate: '%s | Mika',
    description:
      "Shop handcrafted children's frocks and dresses at Mika. Breathable cottons, twirl-ready tulle and festive edits delivered across Pakistan with Cash on Delivery.",
    keywords: [
      'kids frocks pakistan',
      'children dresses pakistan',
      'girls frocks',
      'baby frocks online',
      'party dresses for girls',
      'eid frocks for kids',
      'wedding frocks for girls',
      'mika kids',
      'mika frocks',
      'cash on delivery kids clothes',
    ],
  },
} as const

export type Brand = typeof brand
