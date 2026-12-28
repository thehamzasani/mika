// prisma/seed.ts
import { PrismaClient, NoticeType } from '@prisma/client'
import bcrypt from 'bcryptjs'

const db = new PrismaClient()

async function main() {
  console.log('🌱 Seeding TechBazaar PK database...')

  // ─── StoreSettings ────────────────────────────────────────────────────────
  await db.storeSettings.upsert({
    where: { id: 'singleton' },
    update: {},
    create: {
      id: 'singleton',
      lowStockThreshold: 5,
      outOfStockBehavior: 'show_soldout',
    },
  })
  console.log('✓ StoreSettings')

  // ─── DeliverySettings ─────────────────────────────────────────────────────
  await db.deliverySettings.upsert({
    where: { id: 'singleton' },
    update: {},
    create: {
      id: 'singleton',
      freeThreshold: 5000,
      freeEnabled: true,
      defaultDaysMin: 3,
      defaultDaysMax: 5,
      deliveryLabel: 'Standard Delivery',
    },
  })
  console.log('✓ DeliverySettings')

  // ─── CodSettings ──────────────────────────────────────────────────────────
  await db.codSettings.upsert({
    where: { id: 'singleton' },
    update: {},
    create: {
      id: 'singleton',
      enabled: true,
      extraFee: 0,
      maxOrderAmount: null,
      confirmationRequired: true,
      customerNote:
        'Our team will call you to confirm your order before dispatch. Please keep your phone available. Have the exact amount ready at delivery.',
    },
  })
  console.log('✓ CodSettings')

  // ─── DeliveryZones ────────────────────────────────────────────────────────
  const deliveryZones = [
    { province: 'Punjab',      zone: 'Near', fee: 200, daysMin: 2, daysMax: 3 },
    { province: 'Sindh',       zone: 'Near', fee: 250, daysMin: 2, daysMax: 4 },
    { province: 'KPK',         zone: 'Mid',  fee: 300, daysMin: 3, daysMax: 5 },
    { province: 'Balochistan', zone: 'Far',  fee: 400, daysMin: 4, daysMax: 7 },
    { province: 'ICT',         zone: 'Near', fee: 200, daysMin: 2, daysMax: 3 },
    { province: 'AJK',         zone: 'Mid',  fee: 350, daysMin: 3, daysMax: 6 },
    { province: 'GB',          zone: 'Far',  fee: 500, daysMin: 5, daysMax: 10 },
  ]

  for (const zone of deliveryZones) {
    await db.deliveryZone.upsert({
      where: { province: zone.province },
      update: zone,
      create: { ...zone, codEnabled: true, isActive: true },
    })
  }
  console.log('✓ DeliveryZones (7 provinces)')

  // ─── ExchangeRates ────────────────────────────────────────────────────────
  const exchangeRates = [
    { currency: 'USD', rate: 0.003597, symbol: '$',    flag: '🇺🇸', name: 'US Dollar'     },
    { currency: 'AED', rate: 0.013215, symbol: 'AED ', flag: '🇦🇪', name: 'UAE Dirham'    },
    { currency: 'GBP', rate: 0.002831, symbol: '£',    flag: '🇬🇧', name: 'British Pound' },
  ]

  for (const rate of exchangeRates) {
    await db.exchangeRate.upsert({
      where: { currency: rate.currency },
      update: { rate: rate.rate, symbol: rate.symbol, flag: rate.flag, name: rate.name },
      create: rate,
    })
  }
  console.log('✓ ExchangeRates (USD, AED, GBP)')

  // ─── Categories ───────────────────────────────────────────────────────────
  const laptopsParent = await db.category.upsert({
    where: { slug: 'laptops' },
    update: {},
    create: {
      name: 'Laptops',
      slug: 'laptops',
      description: 'Browse our range of laptops for work, gaming, and everyday use.',
      image: 'https://placehold.co/200x200/f0f6ff/1557a0?text=Laptops',
    },
  })

  const componentsParent = await db.category.upsert({
    where: { slug: 'components' },
    update: {},
    create: {
      name: 'Components',
      slug: 'components',
      description: 'CPUs, GPUs, RAM, storage, and more.',
      image: 'https://placehold.co/200x200/f0f6ff/1557a0?text=Components',
    },
  })

  const peripheralsParent = await db.category.upsert({
    where: { slug: 'peripherals' },
    update: {},
    create: {
      name: 'Peripherals',
      slug: 'peripherals',
      description: 'Keyboards, mice, monitors, headsets, and accessories.',
      image: 'https://placehold.co/200x200/f0f6ff/1557a0?text=Peripherals',
    },
  })

  // Sub-categories for Laptops
  await db.category.upsert({
    where: { slug: 'gaming-laptops' },
    update: {},
    create: {
      name: 'Gaming Laptops',
      slug: 'gaming-laptops',
      description: 'High-performance laptops for gaming.',
      image: 'https://placehold.co/200x200/f0f6ff/1557a0?text=Gaming',
      parentId: laptopsParent.id,
    },
  })

  await db.category.upsert({
    where: { slug: 'business-laptops' },
    update: {},
    create: {
      name: 'Business Laptops',
      slug: 'business-laptops',
      description: 'Professional laptops for business use.',
      image: 'https://placehold.co/200x200/f0f6ff/1557a0?text=Business',
      parentId: laptopsParent.id,
    },
  })

  // Sub-categories for Components
  const gpuCategory = await db.category.upsert({
    where: { slug: 'graphics-cards' },
    update: {},
    create: {
      name: 'Graphics Cards',
      slug: 'graphics-cards',
      description: 'GPUs for gaming and professional workloads.',
      image: 'https://placehold.co/200x200/f0f6ff/1557a0?text=GPU',
      parentId: componentsParent.id,
    },
  })

  await db.category.upsert({
    where: { slug: 'processors' },
    update: {},
    create: {
      name: 'Processors',
      slug: 'processors',
      description: 'Intel and AMD CPUs.',
      image: 'https://placehold.co/200x200/f0f6ff/1557a0?text=CPU',
      parentId: componentsParent.id,
    },
  })

  // Sub-categories for Peripherals
  const keyboardCategory = await db.category.upsert({
    where: { slug: 'keyboards' },
    update: {},
    create: {
      name: 'Keyboards',
      slug: 'keyboards',
      description: 'Mechanical, membrane, and wireless keyboards.',
      image: 'https://placehold.co/200x200/f0f6ff/1557a0?text=Keyboards',
      parentId: peripheralsParent.id,
    },
  })

  await db.category.upsert({
    where: { slug: 'mice' },
    update: {},
    create: {
      name: 'Mice',
      slug: 'mice',
      description: 'Gaming and office mice.',
      image: 'https://placehold.co/200x200/f0f6ff/1557a0?text=Mice',
      parentId: peripheralsParent.id,
    },
  })

  console.log('✓ Categories (3 parents + 6 sub-categories)')

  // ─── Brands ───────────────────────────────────────────────────────────────
  const dellBrand = await db.brand.upsert({
    where: { slug: 'dell' },
    update: {},
    create: {
      name: 'Dell',
      slug: 'dell',
      logo: 'https://placehold.co/200x80/ffffff/1557a0?text=Dell',
    },
  })

  const asusBrand = await db.brand.upsert({
    where: { slug: 'asus' },
    update: {},
    create: {
      name: 'ASUS',
      slug: 'asus',
      logo: 'https://placehold.co/200x80/ffffff/1557a0?text=ASUS',
    },
  })

  const logitechBrand = await db.brand.upsert({
    where: { slug: 'logitech' },
    update: {},
    create: {
      name: 'Logitech',
      slug: 'logitech',
      logo: 'https://placehold.co/200x80/ffffff/1557a0?text=Logitech',
    },
  })

  console.log('✓ Brands (Dell, ASUS, Logitech)')

  // ─── Products ─────────────────────────────────────────────────────────────

  // Product 1 — Dell Laptop
  const dellLaptop = await db.product.upsert({
    where: { sku: 'DELL-INS15-001' },
    update: {},
    create: {
      name: 'Dell Inspiron 15 3000',
      slug: 'dell-inspiron-15-3000',
      description:
        'The Dell Inspiron 15 3000 is a reliable everyday laptop featuring Intel Core i5, 8GB RAM, and 512GB SSD. Perfect for students and professionals in Pakistan.',
      price: 89999,
      comparePrice: 105000,
      sku: 'DELL-INS15-001',
      stock: 0,
      sold: 45,
      images: [
        'https://placehold.co/800x800/f0f6ff/1557a0?text=Dell+Inspiron+15',
        'https://placehold.co/800x800/e8f0fb/0f3d7a?text=Dell+Side+View',
      ],
      isFeatured: true,
      isActive: true,
      specs: {
        Processor: 'Intel Core i5-1235U',
        RAM: '8GB DDR4',
        Storage: '512GB NVMe SSD',
        Display: '15.6" FHD (1920x1080)',
        Battery: '41WHr, 3-Cell',
        OS: 'Windows 11 Home',
        Weight: '1.65 kg',
      },
      categoryId: laptopsParent.id,
      brandId: dellBrand.id,
    },
  })

  // Variants for Dell Laptop
  const dellVariant1 = await db.productVariant.upsert({
    where: { sku: 'DELL-INS15-8GB' },
    update: {},
    create: {
      productId: dellLaptop.id,
      name: 'RAM',
      value: '8GB',
      priceModifier: 0,
      stock: 15,
      sku: 'DELL-INS15-8GB',
      isActive: true,
    },
  })

  const dellVariant2 = await db.productVariant.upsert({
    where: { sku: 'DELL-INS15-16GB' },
    update: {},
    create: {
      productId: dellLaptop.id,
      name: 'RAM',
      value: '16GB',
      priceModifier: 10000,
      stock: 8,
      sku: 'DELL-INS15-16GB',
      isActive: true,
    },
  })

  // Sync product.stock = sum of variant stocks
  await db.product.update({
    where: { id: dellLaptop.id },
    data: { stock: dellVariant1.stock + dellVariant2.stock },
  })

  // Product 2 — ASUS ROG Gaming Laptop
  const asusROG = await db.product.upsert({
    where: { sku: 'ASUS-ROG-G15-001' },
    update: {},
    create: {
      name: 'ASUS ROG Strix G15 Gaming Laptop',
      slug: 'asus-rog-strix-g15',
      description:
        'Unleash your gaming potential with the ASUS ROG Strix G15. Powered by AMD Ryzen 7, RTX 3060 GPU, and a 144Hz display for buttery smooth gameplay.',
      price: 219999,
      comparePrice: 245000,
      sku: 'ASUS-ROG-G15-001',
      stock: 12,
      sold: 28,
      images: [
        'https://placehold.co/800x800/f0f6ff/1557a0?text=ASUS+ROG+Strix',
        'https://placehold.co/800x800/e8f0fb/0f3d7a?text=ROG+Keyboard',
      ],
      isFeatured: true,
      isActive: true,
      specs: {
        Processor: 'AMD Ryzen 7 6800H',
        GPU: 'NVIDIA GeForce RTX 3060 6GB',
        RAM: '16GB DDR5',
        Storage: '512GB NVMe SSD',
        Display: '15.6" FHD 144Hz',
        Battery: '90WHr',
        OS: 'Windows 11 Home',
      },
      categoryId: laptopsParent.id,
      brandId: asusBrand.id,
    },
  })

  // Product 3 — Logitech Keyboard
  const logitechKeyboard = await db.product.upsert({
    where: { sku: 'LOG-K380-001' },
    update: {},
    create: {
      name: 'Logitech K380 Multi-Device Bluetooth Keyboard',
      slug: 'logitech-k380-bluetooth-keyboard',
      description:
        'The Logitech K380 lets you connect and type on up to 3 devices simultaneously. Compact design with a 2-year battery life — ideal for home and office use.',
      price: 7999,
      comparePrice: 9500,
      sku: 'LOG-K380-001',
      stock: 0,
      sold: 120,
      images: [
        'https://placehold.co/800x800/f0f6ff/1557a0?text=Logitech+K380',
        'https://placehold.co/800x800/e8f0fb/0f3d7a?text=K380+Side',
      ],
      isFeatured: true,
      isActive: true,
      specs: {
        Connectivity: 'Bluetooth 3.0',
        'Multi-Device': 'Up to 3 devices',
        Battery: 'AAA x2, up to 2 years',
        Layout: 'US English / Compact',
        'OS Compatibility': 'Windows, macOS, Android, iOS, Chrome OS',
        Weight: '423g',
      },
      categoryId: keyboardCategory.id,
      brandId: logitechBrand.id,
    },
  })

  // Variants for Keyboard (Color)
  const keyboardBlack = await db.productVariant.upsert({
    where: { sku: 'LOG-K380-BLACK' },
    update: {},
    create: {
      productId: logitechKeyboard.id,
      name: 'Color',
      value: 'Off-White',
      priceModifier: 0,
      stock: 25,
      sku: 'LOG-K380-BLACK',
      isActive: true,
    },
  })

  const keyboardRose = await db.productVariant.upsert({
    where: { sku: 'LOG-K380-ROSE' },
    update: {},
    create: {
      productId: logitechKeyboard.id,
      name: 'Color',
      value: 'Rose',
      priceModifier: 0,
      stock: 18,
      sku: 'LOG-K380-ROSE',
      isActive: true,
    },
  })

  const keyboardBlue = await db.productVariant.upsert({
    where: { sku: 'LOG-K380-BLUE' },
    update: {},
    create: {
      productId: logitechKeyboard.id,
      name: 'Color',
      value: 'Blueberry',
      priceModifier: 0,
      stock: 12,
      sku: 'LOG-K380-BLUE',
      isActive: true,
    },
  })

  await db.product.update({
    where: { id: logitechKeyboard.id },
    data: { stock: keyboardBlack.stock + keyboardRose.stock + keyboardBlue.stock },
  })

  // Product 4 — ASUS GPU
  const asusGPU = await db.product.upsert({
    where: { sku: 'ASUS-RTX4070-001' },
    update: {},
    create: {
      name: 'ASUS Dual GeForce RTX 4070 OC Edition',
      slug: 'asus-dual-rtx-4070-oc',
      description:
        'The ASUS Dual RTX 4070 delivers next-gen performance for 1440p and 4K gaming. Features DLSS 3, Ada Lovelace architecture, and dual-fan ASUS Axial-tech cooling.',
      price: 129999,
      comparePrice: 145000,
      sku: 'ASUS-RTX4070-001',
      stock: 6,
      sold: 15,
      images: [
        'https://placehold.co/800x800/f0f6ff/1557a0?text=RTX+4070',
        'https://placehold.co/800x800/e8f0fb/0f3d7a?text=GPU+Back',
      ],
      isFeatured: true,
      isActive: true,
      specs: {
        GPU: 'NVIDIA GeForce RTX 4070',
        VRAM: '12GB GDDR6X',
        'Boost Clock': '2520 MHz',
        'Memory Interface': '192-bit',
        'Power Connector': '1x 16-pin',
        TDP: '200W',
        Outputs: '3x DisplayPort 1.4a, 1x HDMI 2.1',
      },
      categoryId: gpuCategory.id,
      brandId: asusBrand.id,
    },
  })

  // Product 5 — Dell Monitor
  const dellMonitor = await db.product.upsert({
    where: { sku: 'DELL-P2422H-001' },
    update: {},
    create: {
      name: 'Dell P2422H 24" FHD IPS Monitor',
      slug: 'dell-p2422h-24-fhd-monitor',
      description:
        'The Dell P2422H is a 24-inch FHD monitor with IPS panel for accurate colors and wide viewing angles. Ideal for office work, design, and everyday computing.',
      price: 34999,
      comparePrice: null,
      sku: 'DELL-P2422H-001',
      stock: 20,
      sold: 55,
      images: [
        'https://placehold.co/800x800/f0f6ff/1557a0?text=Dell+Monitor',
        'https://placehold.co/800x800/e8f0fb/0f3d7a?text=Monitor+Back',
      ],
      isFeatured: false,
      isActive: true,
      specs: {
        'Screen Size': '24 inches',
        Resolution: '1920x1080 (FHD)',
        'Panel Type': 'IPS',
        'Refresh Rate': '60Hz',
        'Response Time': '5ms (GtG)',
        Ports: 'VGA, HDMI, DisplayPort, USB 3.0',
        'Aspect Ratio': '16:9',
      },
      categoryId: peripheralsParent.id,
      brandId: dellBrand.id,
    },
  })

  // Product 6 — Logitech Mouse
  const logitechMouse = await db.product.upsert({
    where: { sku: 'LOG-MX3-001' },
    update: {},
    create: {
      name: 'Logitech MX Master 3S Wireless Mouse',
      slug: 'logitech-mx-master-3s-wireless-mouse',
      description:
        'The MX Master 3S is the most advanced Master Series mouse yet. With an 8K DPI sensor, near-silent clicks, and MagSpeed electromagnetic scrolling, it works on any surface.',
      price: 18999,
      comparePrice: 22000,
      sku: 'LOG-MX3-001',
      stock: 30,
      sold: 88,
      images: [
        'https://placehold.co/800x800/f0f6ff/1557a0?text=MX+Master+3S',
        'https://placehold.co/800x800/e8f0fb/0f3d7a?text=Mouse+Side',
      ],
      isFeatured: true,
      isActive: true,
      specs: {
        Sensor: '8000 DPI Darkfield High Precision',
        Connectivity: 'Bluetooth / USB Receiver (2.4GHz)',
        Battery: 'Rechargeable, up to 70 days',
        Buttons: '7 programmable buttons',
        Scroll: 'MagSpeed Electromagnetic',
        'Multi-Device': 'Up to 3 devices',
        Weight: '141g',
      },
      categoryId: peripheralsParent.id,
      brandId: logitechBrand.id,
    },
  })

  console.log('✓ Products (6 products with variants)')

  // ─── Users ────────────────────────────────────────────────────────────────
  const adminPassword = await bcrypt.hash('Admin@123456', 12)
  const adminUser = await db.user.upsert({
    where: { email: 'customer@test.com' },
    update: {},
    create: {
      name: 'TechBazaar Admin',
      email: 'admin@techbazaar.pk',
      password: adminPassword,
      role: 'ADMIN',
      phone: '03001234567',
      isActive: true,
      emailVerified: new Date(),
    },
  })

  const customerPassword = await bcrypt.hash('Test@123456', 12)
  await db.user.upsert({
    where: { email: 'customer@test.com' },
    update: {},
    create: {
      name: 'Test Customer',
      email: 'customer@test.com',
      password: customerPassword,
      role: 'CUSTOMER',
      phone: '03009876543',
      isActive: true,
      emailVerified: new Date(),
    },
  })

  console.log('✓ Users (admin + customer)')

  // ─── CheckoutNotices ──────────────────────────────────────────────────────
  const existingNotices = await db.checkoutNotice.count()
  if (existingNotices === 0) {
    await db.checkoutNotice.createMany({
      data: [
        {
          type: NoticeType.INFO,
          title: 'Bank Transfer Instructions',
          message:
            'Transfer the exact order amount to HBL Account: 1234-5678901-234 (TechBazaar PK). Include your order number in the transfer description. Upload your payment receipt in the next step.',
          isDismissible: true,
          isActive: true,
          sortOrder: 1,
          createdBy: adminUser.id,
        },
        {
          type: NoticeType.WARNING,
          title: 'COD Confirmation Call',
          message:
            'For Cash on Delivery orders, our team will call you within 24 hours to confirm before dispatch. Please keep your phone available. Orders not confirmed within 48 hours will be cancelled.',
          isDismissible: false,
          isActive: true,
          sortOrder: 2,
          createdBy: adminUser.id,
        },
      ],
    })
  }

  console.log('✓ CheckoutNotices (2 sample notices)')
  console.log('\n✅ Seeding complete!')
  console.log('   Admin:    admin@techbazaar.pk / Admin@123456')
  console.log('   Customer: customer@test.com / Test@123456')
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