// src/app/api/cart/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'
import { brand } from '@/config/brand'

const SESSION_COOKIE = brand.storageKeys.session

// ─── helpers ──────────────────────────────────────────────────────────────────

function getSessionId(request: NextRequest): string | null {
  return request.cookies.get(SESSION_COOKIE)?.value ?? null
}

function generateSessionId(): string {
  return `guest_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
}

const CART_INCLUDE = {
  items: {
    include: {
      product: {
        select: {
          id: true,
          name: true,
          slug: true,
          price: true,
          comparePrice: true,
          images: true,
          stock: true,
          isActive: true,
        },
      },
      variant: {
        select: {
          id: true,
          name: true,
          value: true,
          priceModifier: true,
          stock: true,
          isActive: true,
        },
      },
    },
  },
} as const

type CartWithItems = Awaited<ReturnType<typeof db.cart.findUnique>> & {
  items: {
    id: string
    cartId: string
    productId: string
    variantId: string | null
    quantity: number
    priceSnapshot: unknown
    product: {
      id: string
      name: string
      slug: string
      price: unknown
      comparePrice: unknown
      images: string[]
      stock: number
      isActive: boolean
    }
    variant: {
      id: string
      name: string
      value: string
      priceModifier: unknown
      stock: number
      isActive: boolean
    } | null
  }[]
} | null

function formatCartResponse(cart: CartWithItems) {
  if (!cart) return { items: [], stockWarnings: [] }

  const stockWarnings: {
    productId: string
    variantId: string | null
    name: string
    requested: number
    available: number
  }[] = []

  const items = cart.items.map((item) => {
    const currentPrice = item.variant
      ? Number(item.product.price) + Number(item.variant.priceModifier)
      : Number(item.product.price)

    const availableStock = item.variant ? item.variant.stock : item.product.stock

    if (item.quantity > availableStock) {
      stockWarnings.push({
        productId: item.productId,
        variantId: item.variantId,
        name: item.product.name,
        requested: item.quantity,
        available: availableStock,
      })
    }

    return {
      id:            item.id,
      cartId:        item.cartId,
      productId:     item.productId,
      variantId:     item.variantId,
      quantity:      item.quantity,
      priceSnapshot: Number(item.priceSnapshot),
      currentPrice,
      product: {
        id:       item.product.id,
        name:     item.product.name,
        slug:     item.product.slug,
        images:   item.product.images,
        stock:    item.product.stock,
        isActive: item.product.isActive,
      },
      variant: item.variant
        ? {
            id:            item.variant.id,
            name:          item.variant.name,
            value:         item.variant.value,
            priceModifier: Number(item.variant.priceModifier),
            stock:         item.variant.stock,
          }
        : null,
    }
  })

  return { items, stockWarnings }
}

// ─── GET ──────────────────────────────────────────────────────────────────────

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const session   = await auth()
    const userId    = session?.user?.id ?? null
    const sessionId = getSessionId(request)

    let cart: CartWithItems = null

    if (userId) {
      cart = await db.cart.findUnique({
        where: { userId },
        include: CART_INCLUDE,
      }) as CartWithItems
    } else if (sessionId) {
      cart = await db.cart.findUnique({
        where: { sessionId },
        include: CART_INCLUDE,
      }) as CartWithItems
    }

    const data = formatCartResponse(cart)

    return NextResponse.json<ApiResponse<typeof data>>({
      success: true,
      data,
    })
  } catch (error) {
    console.error('[GET /api/cart]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to load cart' },
      { status: 500 }
    )
  }
}

// ─── POST ─────────────────────────────────────────────────────────────────────

const addItemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1).optional().nullable(),
  quantity:  z.coerce.number().int().min(1).max(50),
})

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const session   = await auth()
    const userId    = session?.user?.id ?? null
    let sessionId   = getSessionId(request)
    let newSession  = false

    if (!userId && !sessionId) {
      sessionId  = generateSessionId()
      newSession = true
    }

    const body   = await request.json() as unknown
    const parsed = addItemSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.errors[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }

    const { productId, variantId, quantity } = parsed.data

    // Fetch product to validate
    const product = await db.product.findUnique({
      where:  { id: productId, isActive: true },
      select: { id: true, name: true, price: true, stock: true, images: true },
    })

    if (!product) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Product not found' },
        { status: 404 }
      )
    }

    // Fetch variant separately if needed
    let variant: { id: string; stock: number; priceModifier: unknown; isActive: boolean } | null = null
    if (variantId) {
      variant = await db.productVariant.findUnique({
        where:  { id: variantId },
        select: { id: true, stock: true, priceModifier: true, isActive: true },
      })
      if (!variant || !variant.isActive) {
        return NextResponse.json<ApiResponse<never>>(
          { success: false, error: 'Variant not found or unavailable' },
          { status: 404 }
        )
      }
    }

    const availableStock = variant ? variant.stock : product.stock
    const priceSnapshot  = variant
      ? Number(product.price) + Number(variant.priceModifier)
      : Number(product.price)

    // Get or create cart
    let cart: { id: string }
    if (userId) {
      cart = await db.cart.upsert({
        where:  { userId },
        update: {},
        create: { userId },
        select: { id: true },
      })
    } else {
      cart = await db.cart.upsert({
        where:  { sessionId: sessionId! },
        update: {},
        create: { sessionId: sessionId! },
        select: { id: true },
      })
    }

    // Check if item already exists
    const existing = await db.cartItem.findFirst({
      where: {
        cartId:    cart.id,
        productId,
        variantId: variantId ?? null,
      },
    })

    if (existing) {
      const newQty = existing.quantity + quantity
      if (newQty > availableStock) {
        return NextResponse.json<ApiResponse<never>>(
          { success: false, error: `Only ${availableStock} units available` },
          { status: 400 }
        )
      }
      await db.cartItem.update({
        where: { id: existing.id },
        data:  { quantity: newQty },
      })
    } else {
      if (quantity > availableStock) {
        return NextResponse.json<ApiResponse<never>>(
          { success: false, error: `Only ${availableStock} units available` },
          { status: 400 }
        )
      }
      await db.cartItem.create({
        data: {
          cartId:        cart.id,
          productId,
          variantId:     variantId ?? null,
          quantity,
          priceSnapshot,
        },
      })
    }

    // Re-fetch full cart
    const updatedCart = await db.cart.findUnique({
      where:   { id: cart.id },
      include: CART_INCLUDE,
    }) as CartWithItems

    const data = formatCartResponse(updatedCart)

    const response = NextResponse.json<ApiResponse<typeof data>>(
      { success: true, data },
      { status: 201 }
    )

    if (newSession && sessionId) {
      response.cookies.set(SESSION_COOKIE, sessionId, {
        httpOnly: true,
        sameSite: 'lax',
        maxAge:   60 * 60 * 24 * 30,
        path:     '/',
      })
    }

    return response
  } catch (error) {
    console.error('[POST /api/cart]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to add item to cart' },
      { status: 500 }
    )
  }
}

// ─── PATCH ────────────────────────────────────────────────────────────────────

const updateItemSchema = z.object({
  cartItemId: z.string().min(1),
  quantity:   z.coerce.number().int().min(0).max(50),
})

export async function PATCH(request: NextRequest): Promise<NextResponse> {
  try {
    const session   = await auth()
    const userId    = session?.user?.id ?? null
    const sessionId = getSessionId(request)

    const body   = await request.json() as unknown
    const parsed = updateItemSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.errors[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }

    const { cartItemId, quantity } = parsed.data

    const cartItem = await db.cartItem.findUnique({
      where:   { id: cartItemId },
      include: {
        cart:    { select: { id: true, userId: true, sessionId: true } },
        product: { select: { stock: true } },
        variant: { select: { stock: true } },
      },
    })

    if (!cartItem) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Cart item not found' },
        { status: 404 }
      )
    }

    const isOwner =
      (userId && cartItem.cart.userId === userId) ||
      (sessionId && cartItem.cart.sessionId === sessionId)

    if (!isOwner) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      )
    }

    if (quantity === 0) {
      await db.cartItem.delete({ where: { id: cartItemId } })
    } else {
      const availableStock = cartItem.variant
        ? cartItem.variant.stock
        : cartItem.product.stock

      if (quantity > availableStock) {
        return NextResponse.json<ApiResponse<never>>(
          { success: false, error: `Only ${availableStock} units available` },
          { status: 400 }
        )
      }
      await db.cartItem.update({
        where: { id: cartItemId },
        data:  { quantity },
      })
    }

    const updatedCart = await db.cart.findUnique({
      where:   { id: cartItem.cart.id },
      include: CART_INCLUDE,
    }) as CartWithItems

    const data = formatCartResponse(updatedCart)

    return NextResponse.json<ApiResponse<typeof data>>({ success: true, data })
  } catch (error) {
    console.error('[PATCH /api/cart]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to update cart' },
      { status: 500 }
    )
  }
}

// ─── DELETE ───────────────────────────────────────────────────────────────────

export async function DELETE(request: NextRequest): Promise<NextResponse> {
  try {
    const session   = await auth()
    const userId    = session?.user?.id ?? null
    const sessionId = getSessionId(request)

    const cartItemId = request.nextUrl.searchParams.get('cartItemId')
    if (!cartItemId) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'cartItemId is required' },
        { status: 400 }
      )
    }

    const cartItem = await db.cartItem.findUnique({
      where:   { id: cartItemId },
      include: { cart: { select: { userId: true, sessionId: true } } },
    })

    if (!cartItem) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Cart item not found' },
        { status: 404 }
      )
    }

    const isOwner =
      (userId && cartItem.cart.userId === userId) ||
      (sessionId && cartItem.cart.sessionId === sessionId)

    if (!isOwner) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      )
    }

    await db.cartItem.delete({ where: { id: cartItemId } })

    return NextResponse.json<ApiResponse<{ deleted: true }>>({
      success: true,
      data: { deleted: true },
    })
  } catch (error) {
    console.error('[DELETE /api/cart]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to remove item' },
      { status: 500 }
    )
  }
}