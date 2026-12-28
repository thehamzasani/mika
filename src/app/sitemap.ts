// src/app/sitemap.ts
import type { MetadataRoute } from 'next'
import { db } from '@/lib/db'

export const revalidate = 86400 // revalidate daily

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  const now     = new Date()

  // Static routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url:             `${baseUrl}/`,
      lastModified:    now,
      changeFrequency: 'daily',
      priority:        1.0,
    },
    {
      url:             `${baseUrl}/products`,
      lastModified:    now,
      changeFrequency: 'daily',
      priority:        0.9,
    },
    {
      url:             `${baseUrl}/search`,
      lastModified:    now,
      changeFrequency: 'weekly',
      priority:        0.5,
    },
    {
      url:             `${baseUrl}/faq`,
      lastModified:    now,
      changeFrequency: 'monthly',
      priority:        0.4,
    },
    {
      url:             `${baseUrl}/privacy-policy`,
      lastModified:    now,
      changeFrequency: 'yearly',
      priority:        0.2,
    },
    {
      url:             `${baseUrl}/terms`,
      lastModified:    now,
      changeFrequency: 'yearly',
      priority:        0.2,
    },
    {
      url:             `${baseUrl}/return-policy`,
      lastModified:    now,
      changeFrequency: 'yearly',
      priority:        0.2,
    },
  ]

  // Product pages
  let productRoutes: MetadataRoute.Sitemap = []
  try {
    const products = await db.product.findMany({
      where:   { isActive: true },
      select:  { slug: true, updatedAt: true },
      orderBy: { sold: 'desc' },
    })
    productRoutes = products.map((p) => ({
      url:             `${baseUrl}/products/${p.slug}`,
      lastModified:    p.updatedAt,
      changeFrequency: 'weekly' as const,
      priority:        0.8,
    }))
  } catch {
    // DB unavailable at build time — skip
  }

  // Category pages
  let categoryRoutes: MetadataRoute.Sitemap = []
  try {
    const categories = await db.category.findMany({
      select:  { slug: true, updatedAt: false, createdAt: true },
      orderBy: { name: 'asc' },
    })
    categoryRoutes = categories.map((c) => ({
      url:             `${baseUrl}/category/${c.slug}`,
      lastModified:    now,
      changeFrequency: 'weekly' as const,
      priority:        0.7,
    }))
  } catch {
    // DB unavailable at build time — skip
  }

  return [...staticRoutes, ...productRoutes, ...categoryRoutes]
}