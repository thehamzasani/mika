// src/lib/db.ts
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

/**
 * Keep the user's connection_limit setting, but raise Prisma's pool timeout
 * from the 10s default. On remote pooled databases, sequential queries queued
 * behind a small connection limit (e.g. during static builds) can otherwise
 * trip the pool timeout before they even run.
 */
function getDatasourceUrl(): string | undefined {
  const raw = process.env.DATABASE_URL
  if (!raw) return undefined
  try {
    const url = new URL(raw)
    if (!url.searchParams.has('pool_timeout')) {
      url.searchParams.set('pool_timeout', '30')
    }
    return url.toString()
  } catch {
    return raw
  }
}

const datasourceUrl = getDatasourceUrl()

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(datasourceUrl ? { datasourceUrl } : {}),
    log:
      process.env.NODE_ENV === 'development'
        ? ['error', 'warn']
        : ['error'],
  })

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = db
}
