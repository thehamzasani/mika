// prisma/seed.ts
import { PrismaClient, NoticeType } from '@prisma/client'
import bcrypt from 'bcryptjs'

// Use the session pooler (DIRECT_URL) for CLI seeding when available — it is
// more reliable for long-running multi-query scripts than the transaction pooler.
const seedUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL
const db = new PrismaClient(
  seedUrl ? { datasources: { db: { url: seedUrl } } } : undefined
)

// ─── Catalog reference data ───────────────────────────────────────────────────

const SIZES = [
  { label: '0-1Y', ageGroup: '0-2', sortOrder: 1 },
  { label: '1-2Y', ageGroup: '0-2', sortOrder: 2 },
  { label: '2-3Y', ageGroup: '2-4', sortOrder: 3 },
  { label: '3-4Y', ageGroup: '2-4', sortOrder: 4 },
  { label: '4-5Y', ageGroup: '4-6', sortOrder: 5 },
  { label: '5-6Y', ageGroup: '4-6', sortOrder: 6 },
  { label: '6-7Y', ageGroup: '6-9', sortOrder: 7 },
  { label: '7-8Y', ageGroup: '6-9', sortOrder: 8 },
  { label: '8-9Y', ageGroup: '6-9', sortOrder: 9 },
  { label: '9-10Y', ageGroup: '9-12', sortOrder: 10 },
  { label: '10-11Y', ageGroup: '9-12', sortOrder: 11 },
  { label: '11-12Y', ageGroup: '9-12', sortOrder: 12 },
] as const

const OCCASIONS = [
  {
    name: 'Eid',
    slug: 'eid',
    description: 'Festive sparkle — velvet, gold trim and embroidered details.',
    sortOrder: 1,
  },
  {
    name: 'Birthday',
    slug: 'birthday',
    description: 'Tulle, satin bows and party-ready twirls.',
    sortOrder: 2,
  },
  {
    name: 'Wedding',
    slug: 'wedding',
    description: 'Heirloom lace and organza for flower girls and celebrations.',
    sortOrder: 3,
  },
  {
    name: 'Everyday',
    slug: 'everyday',
    description: 'Breezy organic cottons for play and daily adventures.',
    sortOrder: 4,
  },
] as const

// Palette swatches used for the placeholder product photography
const SWATCH = {
  blush: { name: 'Blush', hex: '#F7B7C3' },
  cream: { name: 'Cream', hex: '#FFF9F3' },
  mint: { name: 'Mint', hex: '#BFE3D0' },
  butter: { name: 'Butter', hex: '#FFE29A' },
  plum: { name: 'Plum', hex: '#4A2E4F' },
  rose: { name: 'Rose', hex: '#D98C9A' },
  ivory: { name: 'Ivory', hex: '#F7EFE3' },
  sky: { name: 'Sky', hex: '#C7DDF0' },
} as const

const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || 'dnvfzrn61'

function cloudinaryImage(publicId: string) {
  return `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload/f_auto,q_auto,w_1000,c_limit/${publicId}`
}

function placeholder(text: string, bg: string, fg = '4A2E4F') {
  return `https://placehold.co/800x1000/${bg.replace('#', '')}/${fg}?text=${encodeURIComponent(text)}`
}

// ─── Seed types ───────────────────────────────────────────────────────────────

interface SeedColor {
  name: string
  hex: string
  images?: string[]
}

interface SeedProduct {
  name: string
  slug: string
  description: string
  fabric: string
  careInstructions: string
  price: number
  comparePrice?: number | null
  sku: string
  images: string[]
  isFeatured: boolean
  colors: SeedColor[]
  sizes: string[]
  sizeChart?: boolean
  occasions: string[]
  stockPerVariant?: number
  categorySlug: string
}

async function main() {
  console.log('🌱 Seeding Mika database...')

  // ─── Store settings ───────────────────────────────────────────────────────
  await Promise.all([
    db.storeSettings.upsert({
      where: { id: 'singleton' },
      update: {},
      create: {
        id: 'singleton',
        lowStockThreshold: 5,
        outOfStockBehavior: 'show_soldout',
      },
    }),
    db.deliverySettings.upsert({
      where: { id: 'singleton' },
      update: {},
      create: {
        id: 'singleton',
        freeThreshold: 5000,
        freeEnabled: true,
        defaultDaysMin: 2,
        defaultDaysMax: 4,
        deliveryLabel: 'Standard Delivery',
      },
    }),
    db.codSettings.upsert({
      where: { id: 'singleton' },
      update: {},
      create: {
        id: 'singleton',
        enabled: true,
        extraFee: 0,
        maxOrderAmount: null,
        confirmationRequired: true,
        customerNote:
          'Our team will call you to confirm your order before dispatch. Please keep your phone available and have the exact amount ready at delivery.',
      },
    }),
  ])
  console.log('✓ StoreSettings / DeliverySettings / CodSettings')

  // ─── Delivery zones (province-based, editable in admin) ───────────────────
  const deliveryZones = [
    { province: 'Punjab', zone: 'Near', fee: 200, daysMin: 2, daysMax: 3 },
    { province: 'Sindh', zone: 'Near', fee: 250, daysMin: 2, daysMax: 4 },
    { province: 'KPK', zone: 'Mid', fee: 300, daysMin: 3, daysMax: 5 },
    { province: 'Balochistan', zone: 'Far', fee: 400, daysMin: 4, daysMax: 7 },
    { province: 'ICT', zone: 'Near', fee: 200, daysMin: 2, daysMax: 3 },
    { province: 'AJK', zone: 'Mid', fee: 350, daysMin: 3, daysMax: 6 },
    { province: 'GB', zone: 'Far', fee: 500, daysMin: 5, daysMax: 10 },
  ]

  await Promise.all(
    deliveryZones.map((zone) =>
      db.deliveryZone.upsert({
        where: { province: zone.province },
        update: zone,
        create: { ...zone, codEnabled: true, isActive: true },
      })
    )
  )
  console.log('✓ DeliveryZones (7 provinces)')

  // ─── Sizes (global, age-grouped) ──────────────────────────────────────────
  await Promise.all(
    SIZES.map((size) =>
      db.sizeOption.upsert({
        where: { label: size.label },
        update: { ageGroup: size.ageGroup, sortOrder: size.sortOrder, isActive: true },
        create: { ...size, isActive: true },
      })
    )
  )
  const sizeRecords = await db.sizeOption.findMany({
    where: { label: { in: SIZES.map((s) => s.label) } },
    select: { id: true, label: true, sortOrder: true },
  })
  const sizeByLabel = new Map(sizeRecords.map((s) => [s.label, s]))
  console.log(`✓ Sizes (${SIZES.length} sizes, 5 age groups)`)

  // ─── Occasions ────────────────────────────────────────────────────────────
  await Promise.all(
    OCCASIONS.map((occasion) =>
      db.occasion.upsert({
        where: { slug: occasion.slug },
        update: {
          name: occasion.name,
          description: occasion.description,
          sortOrder: occasion.sortOrder,
          isActive: true,
        },
        create: { ...occasion, isActive: true },
      })
    )
  )
  const occasionRecords = await db.occasion.findMany({
    select: { id: true, slug: true },
  })
  const occasionBySlug = new Map(occasionRecords.map((o) => [o.slug, o.id]))
  console.log('✓ Occasions (Eid, Birthday, Wedding, Everyday)')

  // ─── Categories ───────────────────────────────────────────────────────────
  const frocksCategoryImage = cloudinaryImage('screen_fx1dsg')
  const frocksCategory = await db.category.upsert({
    where: { slug: 'girls-frocks' },
    update: {
      name: "Girls' Frocks",
      description:
        'Breathable cottons, hand-smocked bodices, and twirl-ready tulle for every celebration.',
      image: frocksCategoryImage,
      isActive: true,
    },
    create: {
      name: "Girls' Frocks",
      slug: 'girls-frocks',
      description:
        'Breathable cottons, hand-smocked bodices, and twirl-ready tulle for every celebration.',
      image: frocksCategoryImage,
      isActive: true,
    },
  })

  const subCategories = [
    {
      slug: 'party-frocks',
      name: 'Party Frocks',
      description: 'Tulle, organza and velvet frocks for birthdays and celebrations.',
      image: cloudinaryImage('screen_lvedyf'),
    },
    {
      slug: 'everyday-frocks',
      name: 'Everyday Frocks',
      description: 'Soft, breathable cottons and linens made for play.',
      image: cloudinaryImage('screen_inzkwc'),
    },
    {
      slug: 'festive-frocks',
      name: 'Festive Frocks',
      description: 'Eid and wedding edits with embroidery, lace and gold trim.',
      image: cloudinaryImage('screen_nis0o2'),
    },
  ]

  await Promise.all(
    subCategories.map((cat) =>
      db.category.upsert({
        where: { slug: cat.slug },
        update: {
          name: cat.name,
          description: cat.description,
          image: cat.image,
          parentId: frocksCategory.id,
          isActive: true,
        },
        create: {
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          image: cat.image,
          parentId: frocksCategory.id,
          isActive: true,
        },
      })
    )
  )
  const categoryRecords = await db.category.findMany({
    where: { slug: { in: ['girls-frocks', ...subCategories.map((c) => c.slug)] } },
    select: { id: true, slug: true },
  })
  const categoryBySlug = new Map(categoryRecords.map((c) => [c.slug, c.id]))
  console.log("✓ Categories (Girls' Frocks + 3 sub-categories)")

  // ─── Demo products ────────────────────────────────────────────────────────
  const products: SeedProduct[] = [
    {
      name: 'Petal Twirl Organza Frock',
      slug: 'petal-twirl-organza-frock',
      description:
        'A twirl-ready organza frock with a soft cotton lining and hand-finished satin bow. Layered tulle gives every spin a little extra magic — perfect for birthdays and family celebrations.',
      fabric: 'Organza shell with 100% breathable cotton lining',
      careInstructions: 'Gentle hand wash cold with like colours. Line dry in shade. Warm iron on reverse.',
      price: 1899,
      comparePrice: null,
      sku: 'MK-PETAL-001',
      images: [cloudinaryImage('screen_fx1dsg'), cloudinaryImage('screen_jdnb39')],
      isFeatured: true,
      colors: [
        { ...SWATCH.blush, images: [cloudinaryImage('screen_fx1dsg')] },
        { ...SWATCH.rose, images: [cloudinaryImage('screen_jdnb39')] },
      ],
      sizes: ['0-1Y', '1-2Y', '2-3Y', '3-4Y', '4-5Y', '5-6Y'],
      sizeChart: true,
      occasions: ['birthday', 'wedding'],
      stockPerVariant: 6,
      categorySlug: 'party-frocks',
    },
    {
      name: 'Meadow Daisy Linen Dress',
      slug: 'meadow-daisy-linen-dress',
      description:
        'An airy linen dress with a smocked bodice and daisy embroidery at the hem. Soft on sensitive skin and easy to move in — made for sunny picnics and everyday play.',
      fabric: '100% washed linen with cotton voile lining',
      careInstructions: 'Machine wash gentle in cold water. Do not bleach. Tumble dry low or line dry.',
      price: 1499,
      comparePrice: null,
      sku: 'MK-MEADOW-002',
      images: [cloudinaryImage('screen_inzkwc'), cloudinaryImage('screen_q1tuw4')],
      isFeatured: true,
      colors: [
        { ...SWATCH.mint, images: [cloudinaryImage('screen_inzkwc')] },
        { ...SWATCH.butter, images: [cloudinaryImage('screen_q1tuw4')] },
      ],
      sizes: ['0-1Y', '1-2Y', '2-3Y', '3-4Y', '4-5Y', '5-6Y', '6-7Y'],
      sizeChart: false,
      occasions: ['everyday', 'birthday'],
      stockPerVariant: 8,
      categorySlug: 'everyday-frocks',
    },
    {
      name: 'Sunbeam Tiered Frock',
      slug: 'sunbeam-tiered-frock',
      description:
        'A cheerful tiered frock in crisp organic poplin with adjustable shoulder ties and roomy pockets. Light, bright and made for skipping through the day.',
      fabric: 'Organic cotton poplin',
      careInstructions: 'Machine wash cold. Tumble dry low. Warm iron if needed.',
      price: 1650,
      comparePrice: null,
      sku: 'MK-SUNBEAM-003',
      images: [cloudinaryImage('screen_q1tuw4'), cloudinaryImage('screen_hm47al')],
      isFeatured: true,
      colors: [
        { ...SWATCH.butter, images: [cloudinaryImage('screen_q1tuw4')] },
        { ...SWATCH.sky, images: [cloudinaryImage('screen_hm47al')] },
      ],
      sizes: ['2-3Y', '3-4Y', '4-5Y', '5-6Y', '6-7Y', '7-8Y', '8-9Y'],
      sizeChart: false,
      occasions: ['everyday', 'birthday'],
      stockPerVariant: 7,
      categorySlug: 'everyday-frocks',
    },
    {
      name: 'Plum Velvet Party Dress',
      slug: 'plum-velvet-party-dress',
      description:
        'A rich plum velvet dress with a rounded collar, piped waist and covered buttons down the back. Softly lined for comfort at winter weddings and festive gatherings.',
      fabric: 'Plush stretch velvet with 100% cotton lining',
      careInstructions: 'Dry clean or gentle hand wash cold. Do not wring. Dry flat in shade.',
      price: 2499,
      comparePrice: null,
      sku: 'MK-PLUM-004',
      images: [cloudinaryImage('screen_lvedyf'), cloudinaryImage('screen_jdnb39')],
      isFeatured: true,
      colors: [
        { ...SWATCH.plum, images: [cloudinaryImage('screen_lvedyf')] },
        { ...SWATCH.rose, images: [cloudinaryImage('screen_jdnb39')] },
      ],
      sizes: ['2-3Y', '3-4Y', '4-5Y', '5-6Y', '6-7Y', '7-8Y', '8-9Y', '9-10Y'],
      sizeChart: true,
      occasions: ['wedding', 'eid', 'birthday'],
      stockPerVariant: 5,
      categorySlug: 'party-frocks',
    },
    {
      name: 'Ivory Heirloom Lace Frock',
      slug: 'ivory-heirloom-lace-frock',
      description:
        'An heirloom lace frock with delicate scalloped edges and a satin ribbon sash. Designed for flower girls, Eid mornings and all the photographs you will treasure.',
      fabric: 'Soft floral lace over cotton satin lining',
      careInstructions: 'Hand wash cold with mild soap. Do not bleach. Line dry flat in shade.',
      price: 2799,
      comparePrice: null,
      sku: 'MK-IVORY-005',
      images: [cloudinaryImage('screen_nis0o2'), cloudinaryImage('screen_xgoi8j')],
      isFeatured: false,
      colors: [
        { ...SWATCH.ivory, images: [cloudinaryImage('screen_nis0o2')] },
        { ...SWATCH.blush, images: [cloudinaryImage('screen_xgoi8j')] },
      ],
      sizes: ['0-1Y', '1-2Y', '2-3Y', '3-4Y', '4-5Y', '5-6Y', '6-7Y', '7-8Y'],
      sizeChart: true,
      occasions: ['wedding', 'eid'],
      stockPerVariant: 4,
      categorySlug: 'festive-frocks',
    },
    {
      name: 'Rosebud Smocked Frock',
      slug: 'rosebud-smocked-frock',
      description:
        'A classic hand-smocked cotton frock with tiny rosebud embroidery and a floaty gathered skirt. Comfy enough for all-day play and sweet enough for Eid visits.',
      fabric: '100% soft combed cotton',
      careInstructions: 'Machine wash gentle cold. Line dry in shade. Iron on medium.',
      price: 1350,
      comparePrice: null,
      sku: 'MK-ROSEBUD-006',
      images: [cloudinaryImage('screen_oqvzmr'), cloudinaryImage('screen_z8nb8x')],
      isFeatured: false,
      colors: [
        { ...SWATCH.rose, images: [cloudinaryImage('screen_oqvzmr')] },
        { ...SWATCH.mint, images: [cloudinaryImage('screen_z8nb8x')] },
      ],
      sizes: ['0-1Y', '1-2Y', '2-3Y', '3-4Y', '4-5Y', '5-6Y'],
      sizeChart: false,
      occasions: ['everyday', 'eid'],
      stockPerVariant: 9,
      categorySlug: 'festive-frocks',
    },
  ]

  // Upsert all products first (one round-trip per product, run together)
  const productRecords = await Promise.all(
    products.map((item) => {
      const categoryId = categoryBySlug.get(item.categorySlug)!
      const totalStock = item.colors.length * item.sizes.length * (item.stockPerVariant ?? 5)
      return db.product.upsert({
        where: { sku: item.sku },
        update: {
          name: item.name,
          slug: item.slug,
          description: item.description,
          fabric: item.fabric,
          careInstructions: item.careInstructions,
          price: item.price,
          comparePrice: item.comparePrice ?? null,
          images: item.images,
          isFeatured: item.isFeatured,
          isActive: true,
          categoryId,
          brandId: null,
          stock: totalStock,
          sold: 0,
        },
        create: {
          name: item.name,
          slug: item.slug,
          description: item.description,
          fabric: item.fabric,
          careInstructions: item.careInstructions,
          price: item.price,
          comparePrice: item.comparePrice ?? null,
          sku: item.sku,
          stock: totalStock,
          sold: 0,
          images: item.images,
          isFeatured: item.isFeatured,
          isActive: true,
          categoryId,
          brandId: null,
        },
      })
    })
  )
  const productBySku = new Map(productRecords.map((p) => [p.sku, p]))

  // Rebuild child rows in batches
  for (const item of products) {
    const product = productBySku.get(item.sku)!
    const stockPerVariant = item.stockPerVariant ?? 5

    await db.productVariant.deleteMany({ where: { productId: product.id } })
    await db.productSizeChart.deleteMany({ where: { productId: product.id } })
    await db.productOccasion.deleteMany({ where: { productId: product.id } })
    await db.productColor.deleteMany({ where: { productId: product.id } })

    // Occasions
    await db.productOccasion.createMany({
      data: item.occasions
        .map((slug) => occasionBySlug.get(slug))
        .filter((id): id is string => Boolean(id))
        .map((occasionId) => ({ productId: product.id, occasionId })),
      skipDuplicates: true,
    })

    // Colours (with per-colour images)
    await db.productColor.createMany({
      data: item.colors.map((c, i) => ({
        productId: product.id,
        name: c.name,
        hex: c.hex,
        images:
          c.images && c.images.length > 0
            ? c.images
            : [placeholder(`${item.name} - ${c.name}`, c.hex)],
        sortOrder: i,
        isActive: true,
      })),
    })
    const colorRecords = await db.productColor.findMany({
      where: { productId: product.id },
      orderBy: { sortOrder: 'asc' },
      select: { id: true, name: true },
    })

    // Size chart (optional per product)
    if (item.sizeChart) {
      const sortedSizes = item.sizes
        .map((label) => sizeByLabel.get(label))
        .filter((s): s is NonNullable<typeof s> => Boolean(s))
        .sort((a, b) => a.sortOrder - b.sortOrder)
      await db.productSizeChart.createMany({
        data: sortedSizes.map((size, i) => ({
          productId: product.id,
          sizeId: size.id,
          chest: Number((16 + i * 1.5).toFixed(1)),
          length: Number((14 + i * 1.75).toFixed(1)),
          unit: 'in',
        })),
        skipDuplicates: true,
      })
    }

    // Colour × size combinations with individual stock
    const variants = colorRecords.flatMap((color) =>
      item.sizes.map((sizeLabel) => {
        const size = sizeByLabel.get(sizeLabel)!
        return {
          productId: product.id,
          colorId: color.id,
          sizeId: size.id,
          name: color.name,
          value: sizeLabel,
          priceModifier: 0,
          stock: stockPerVariant,
          sku: `${item.sku}-${color.name.toUpperCase().replace(/[^A-Z0-9]/g, '')}-${sizeLabel.replace(/[^A-Za-z0-9]/g, '')}`,
          isActive: true,
        }
      })
    )
    await db.productVariant.createMany({ data: variants, skipDuplicates: true })
  }

  console.log(
    `✓ Products (${products.length} demo frocks with colours, sizes, stock combinations & occasions)`
  )

  // ─── Users ────────────────────────────────────────────────────────────────
  const adminPassword = await bcrypt.hash('Admin@123456', 12)
  const customerPassword = await bcrypt.hash('Test@123456', 12)

  const adminUser = await db.user.upsert({
    where: { email: 'admin@mika.pk' },
    update: {},
    create: {
      name: 'Mika Admin',
      email: 'admin@mika.pk',
      password: adminPassword,
      role: 'ADMIN',
      phone: '03001234567',
      isActive: true,
      emailVerified: new Date(),
    },
  })

  await db.user.upsert({
    where: { email: 'customer@mika.pk' },
    update: {},
    create: {
      name: 'Test Customer',
      email: 'customer@mika.pk',
      password: customerPassword,
      role: 'CUSTOMER',
      phone: '03009876543',
      isActive: true,
      emailVerified: new Date(),
    },
  })

  console.log('✓ Users (admin + customer)')

  // ─── Checkout notices ─────────────────────────────────────────────────────
  const existingNotices = await db.checkoutNotice.count()
  if (existingNotices === 0) {
    await db.checkoutNotice.createMany({
      data: [
        {
          type: NoticeType.INFO,
          title: 'Cash on Delivery',
          message:
            'Pay in cash when your Mika parcel arrives at your doorstep. Our team will call to confirm your order before dispatch.',
          isDismissible: true,
          isActive: true,
          sortOrder: 1,
          createdBy: adminUser.id,
        },
        {
          type: NoticeType.WARNING,
          title: 'COD Confirmation Call',
          message:
            'For Cash on Delivery orders, our team will call you within 24 hours to confirm before dispatch. Please keep your phone available.',
          isDismissible: false,
          isActive: true,
          sortOrder: 2,
          createdBy: adminUser.id,
        },
      ],
    })
  }
  console.log('✓ CheckoutNotices')

  console.log('\n✅ Seeding complete!')
  console.log('   Admin:    admin@mika.pk / Admin@123456')
  console.log('   Customer: customer@mika.pk / Test@123456')
}

main()
  .then(async () => {
    await db.$disconnect()
  })
  .catch(async (e) => {
    console.error('❌ Seed failed:', e)
    await db.$disconnect()
    process.exit(1)
  })
