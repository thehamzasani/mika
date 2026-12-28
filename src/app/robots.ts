// src/app/robots.ts
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

  return {
    rules: [
      {
        userAgent: '*',
        allow:     '/',
        disallow:  [
          '/admin/',
          '/admin/*',
          '/api/',
          '/api/*',
          '/checkout/',
          '/checkout/*',
          '/account/',
          '/account/*',
          '/orders/',
          '/orders/*',
          '/wishlist/',
          '/wishlist/*',
          '/track/',
          '/track/*',
        ],
      },
      {
        // Block AI scrapers from content
        userAgent: [
          'GPTBot',
          'ChatGPT-User',
          'CCBot',
          'anthropic-ai',
          'Claude-Web',
        ],
        disallow: '/',
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host:    baseUrl,
  }
}