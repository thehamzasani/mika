// src/middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { auth } from '@/lib/auth'

export default auth(function middleware(req) {
  const { pathname } = req.nextUrl
  const session = req.auth
  const method = req.method.toUpperCase()

  const isAuthenticated = !!session?.user
  const isAdmin = session?.user?.role === 'ADMIN'

  // ─── Admin API routes ─────────────────────────────────────────────────────
  if (pathname.startsWith('/api/admin/')) {
    if (!isAuthenticated || !isAdmin) {
      return NextResponse.json(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      )
    }
    return NextResponse.next()
  }

  // ─── Admin pages ──────────────────────────────────────────────────────────
  if (pathname.startsWith('/admin/') || pathname === '/admin') {
    if (!isAuthenticated || !isAdmin) {
      const loginUrl = new URL('/login', req.url)
      loginUrl.searchParams.set('callbackUrl', pathname)
      return NextResponse.redirect(loginUrl)
    }
    return NextResponse.next()
  }

  // ─── Protected pages ──────────────────────────────────────────────────────
  const protectedPrefixes = ['/account', '/checkout', '/orders', '/wishlist']
  const isProtectedPage = protectedPrefixes.some(
    (p) => pathname === p || pathname.startsWith(p + '/')
  )

  if (isProtectedPage && !isAuthenticated) {
    const loginUrl = new URL('/login', req.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // ─── Protected API routes ─────────────────────────────────────────────────
  const isProtectedApi =
    (pathname === '/api/cart' && ['POST', 'PATCH', 'DELETE'].includes(method)) ||
    (pathname === '/api/orders' && method === 'POST') ||
    (pathname === '/api/wishlist' && method === 'POST') ||
    (pathname === '/api/reviews' && method === 'POST')

  if (isProtectedApi && !isAuthenticated) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    )
  }

  return NextResponse.next()
})

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|images/|icons/|fonts/).*)',
  ],
}