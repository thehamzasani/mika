// src/app/api/orders/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { orderCreateSchema } from '@/lib/validations/order'
import { calculateDelivery } from '@/lib/delivery'
import { generateUniqueOrderNumber } from '@/lib/utils'
import { buildJazzCashRequest } from '@/lib/payments/jazzcash'
import { buildEasypaisaRequest } from '@/lib/payments/easypaisa'
import { z } from 'zod'
import type { ApiResponse } from '@/types'
import { brand } from '@/config/brand'
import { sendOrderConfirmation, sendBankTransferInstructions } from '@/lib/emails'
// Extended schema that accepts client cart items as fallback
const orderCreateExtendedSchema = orderCreateSchema.extend({
  cartItems: z.array(z.object({
    productId:     z.string(),
    variantId:     z.string().nullable().optional(),
    quantity:      z.number().int().min(1),
    priceSnapshot: z.number().min(0),
    name:          z.string(),
  })).optional(),
})

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await auth()
    const userId  = session?.user?.id ?? null

    const body   = await request.json() as unknown
    const parsed = orderCreateExtendedSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.errors[0]?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }

    const {
      shippingAddress,
      paymentMethod,
      province,
      couponCode,
      jazzCashPhone,
      easypaisaPhone,
      paymentProofImage,
      guestEmail,
      guestPhone,
      notes,
      cartItems: clientCartItems,
    } = parsed.data

    // Guest checkout only needs a contact phone on the shipping address;
    // email is optional for order updates.
    const resolvedGuestEmail = userId ? null : (guestEmail ?? null)
    const resolvedGuestPhone =
      userId ? null : (guestPhone ?? shippingAddress.phone ?? null)

    if (!userId && !resolvedGuestEmail && !resolvedGuestPhone) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Please provide a phone number for your order' },
        { status: 401 }
      )
    }

    const SESSION_COOKIE = brand.storageKeys.session
    const sessionId      = request.cookies.get(SESSION_COOKIE)?.value ?? null

    // Try to load cart from DB first
    const cartInclude = {
      items: {
        include: {
          product: { select: { id: true, name: true, sku: true, price: true, stock: true, isActive: true } },
          variant: { select: { id: true, name: true, value: true, priceModifier: true, stock: true, sku: true } },
        },
      },
    } as const

    const dbCart = userId
      ? await db.cart.findUnique({ where: { userId }, include: cartInclude })
      : sessionId
      ? await db.cart.findUnique({ where: { sessionId }, include: cartInclude })
      : null

    // If DB cart is empty but client sent cart items, use those
    const hasDbItems = dbCart && dbCart.items.length > 0

    if (!hasDbItems && (!clientCartItems || clientCartItems.length === 0)) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Your cart is empty' },
        { status: 400 }
      )
    }

    // Validate delivery availability server-side
    try {
      await calculateDelivery(province, 0)
    } catch {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: `Delivery not available to ${province}` },
        { status: 422 }
      )
    }

    const result = await db.$transaction(async (tx) => {
      let subtotal = 0
      type OrderItemInput = {
        productId: string
        variantId: string | null
        name:      string
        sku:       string
        price:     number
        quantity:  number
        total:     number
      }
      const orderItems: OrderItemInput[] = []

      if (hasDbItems && dbCart) {
        // Use DB cart — full stock validation
        for (const item of dbCart.items) {
          if (!item.product.isActive) {
            throw new Error(`"${item.product.name}" is no longer available`)
          }

          const price = item.variant
            ? Number(item.product.price) + Number(item.variant.priceModifier)
            : Number(item.product.price)

          subtotal += price * item.quantity

          if (item.variantId && item.variant) {
            const freshVariant = await tx.productVariant.findUnique({
              where:  { id: item.variantId },
              select: { stock: true, value: true },
            })
            if (!freshVariant || freshVariant.stock < item.quantity) {
              throw new Error(
                `Insufficient stock for "${item.product.name}" (${item.variant.value}). Available: ${freshVariant?.stock ?? 0}`
              )
            }
          } else {
            const freshProduct = await tx.product.findUnique({
              where:  { id: item.productId },
              select: { stock: true },
            })
            if (!freshProduct || freshProduct.stock < item.quantity) {
              throw new Error(
                `Insufficient stock for "${item.product.name}". Available: ${freshProduct?.stock ?? 0}`
              )
            }
          }

          orderItems.push({
            productId: item.productId,
            variantId: item.variantId ?? null,
            name:      item.product.name,
            sku:       item.variant?.sku ?? item.product.sku,
            price,
            quantity:  item.quantity,
            total:     price * item.quantity,
          })
        }
      } else if (clientCartItems && clientCartItems.length > 0) {
        // Fallback: use client-sent cart items, validate each against DB
        for (const item of clientCartItems) {
          const product = await tx.product.findUnique({
            where:  { id: item.productId, isActive: true },
            select: { id: true, name: true, sku: true, price: true, stock: true },
          })

          if (!product) {
            throw new Error(`Product not found: ${item.name}`)
          }

          let variantData: { id: string; name: string; value: string; priceModifier: unknown; stock: number; sku: string | null } | null = null
          if (item.variantId) {
            const found = await tx.productVariant.findUnique({
              where:  { id: item.variantId },
              select: {
                id: true,
                productId: true,
                name: true,
                value: true,
                priceModifier: true,
                stock: true,
                sku: true,
                isActive: true,
              },
            })
            if (!found || found.productId !== product.id || !found.isActive) {
              throw new Error(
                `The selected colour/size for "${product.name}" is no longer available`
              )
            }
            variantData = found
          }

          const availableStock = variantData ? variantData.stock : product.stock
          if (availableStock < item.quantity) {
            throw new Error(`Insufficient stock for "${product.name}". Available: ${availableStock}`)
          }

          // Use server price, not client price (security)
          const serverPrice = variantData
            ? Number(product.price) + Number(variantData.priceModifier)
            : Number(product.price)

          subtotal += serverPrice * item.quantity

          orderItems.push({
            productId: item.productId,
            variantId: item.variantId ?? null,
            name:      product.name,
            sku:       variantData?.sku ?? product.sku,
            price:     serverPrice,
            quantity:  item.quantity,
            total:     serverPrice * item.quantity,
          })
        }
      }

      // b) Re-validate coupon
      let discountAmount = 0
      let coupon = null

      if (couponCode) {
        coupon = await tx.coupon.findUnique({
          where:   { code: couponCode.toUpperCase() },
          include: {
            _count: { select: { usages: true } },
            usages: userId ? { where: { userId }, select: { id: true } } : false,
          },
        })

        if (!coupon || !coupon.isActive) throw new Error('Invalid or inactive coupon')
        if (coupon.expiresAt && coupon.expiresAt < new Date()) throw new Error('Coupon has expired')
        if (coupon.minOrderAmount && subtotal < Number(coupon.minOrderAmount)) {
          throw new Error(`Minimum order Rs. ${Number(coupon.minOrderAmount).toLocaleString()} required for this coupon`)
        }
        if (coupon.usageLimit && coupon._count.usages >= coupon.usageLimit) {
          throw new Error('Coupon usage limit reached')
        }
        if (userId && Array.isArray(coupon.usages) && coupon.usages.length > 0) {
          throw new Error('You have already used this coupon')
        }

        if (coupon.type === 'PERCENTAGE') {
          discountAmount = (subtotal * Number(coupon.value)) / 100
          if (coupon.maxDiscount) discountAmount = Math.min(discountAmount, Number(coupon.maxDiscount))
        } else {
          discountAmount = Math.min(Number(coupon.value), subtotal)
        }
      }

      // c) Re-calculate delivery with actual subtotal
      const finalDelivery = await calculateDelivery(province, subtotal)

      // At launch Mika is Cash on Delivery only — reject COD when the zone,
      // store settings or order value disallow it.
      if (paymentMethod === 'COD' && !finalDelivery.codAvailable) {
        throw new Error(
          finalDelivery.codNote ?? 'Cash on Delivery is not available for this order'
        )
      }
      if (paymentMethod !== 'COD') {
        throw new Error('Only Cash on Delivery is available at checkout')
      }

      const isFreeDelivery =
        finalDelivery.freeThreshold > 0 && subtotal >= finalDelivery.freeThreshold
      const shippingCost   = isFreeDelivery ? 0 : finalDelivery.fee

      // d) Total
      const total = Math.max(0, subtotal - discountAmount + shippingCost)

      // e) Order number
      const orderNumber = await generateUniqueOrderNumber(tx)

      // f) Create order
      const order = await tx.order.create({
        data: {
          userId:           userId ?? null,
          guestEmail:       resolvedGuestEmail,
          guestPhone:       resolvedGuestPhone,
          orderNumber,
          status:           'PENDING',
          paymentMethod:    paymentMethod as 'COD' | 'JAZZCASH' | 'EASYPAISA' | 'HBL_TRANSFER',
          paymentStatus:    'PENDING',
          subtotal,
          discount:         discountAmount,
          shippingCost,
          total,
          totalPKR:         total,
          displayCurrency:  'PKR',
          displayTotal:     total,
          exchangeRateUsed: 1,
          deliveryFee:      shippingCost,
          isFreeDelivery,
          deliveryProvince: province,
          shippingAddress:  shippingAddress as object,
          notes:            notes?.trim() || null,
          paymentProofImage: paymentProofImage ?? null,
          items:         { create: orderItems },
          statusHistory: {
            create: {
              status:    'PENDING',
              note:      'Order placed',
              createdBy: userId ?? undefined,
            },
          },
        },
      })

      

      // Coupon usage
      if (coupon && userId) {
        await tx.couponUsage.create({
          data: { couponId: coupon.id, userId, orderId: order.id },
        })
        await tx.coupon.update({
          where: { id: coupon.id },
          data:  { usedCount: { increment: 1 } },
        })
      }

      // Decrement stock
      for (const item of orderItems) {
        if (item.variantId) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data:  { stock: { decrement: item.quantity } },
          })
        }
        await tx.product.update({
          where: { id: item.productId },
          data:  { stock: { decrement: item.quantity }, sold: { increment: item.quantity } },
        })
      }

      // Clear DB cart if it existed
      if (dbCart) {
        await tx.cartItem.deleteMany({ where: { cartId: dbCart.id } })
      }

      return { order, total, shippingCost }
    })
    

    const orderForEmail = await db.order.findUnique({
      where: { id: result.order.id },
      include: {
        user: { select: { name: true, email: true } },
        items: {
          include: { product: { select: { slug: true } } }
        },
      },
    })
    if (orderForEmail) {
      sendOrderConfirmation(orderForEmail).catch(() => {})
      if (paymentMethod === 'HBL_TRANSFER') {
        sendBankTransferInstructions(orderForEmail).catch(() => {})
      }
    }

    // Payment method handling
    if (paymentMethod === 'JAZZCASH' && jazzCashPhone) {
      const jcRequest = buildJazzCashRequest({
        orderId:      result.order.id,
        orderNumber:  result.order.orderNumber,
        amountPKR:    result.total,
        mobileNumber: jazzCashPhone,
        description:  `${brand.name} order ${result.order.orderNumber}`,
      })

      const apiUrl = process.env.JAZZCASH_API_URL ?? ''
      try {
        const jcRes  = await fetch(apiUrl, {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify(jcRequest),
        })
        const jcData = await jcRes.json() as Record<string, unknown>
        return NextResponse.json<ApiResponse<{ orderId: string; orderNumber: string; jazzCashResponse: unknown }>>({
          success: true,
          data: { orderId: result.order.id, orderNumber: result.order.orderNumber, jazzCashResponse: jcData },
        })
      } catch { /* fall through to COD response */ }
    }

    if (paymentMethod === 'EASYPAISA' && easypaisaPhone) {
      const email = session?.user?.email ?? guestEmail ?? `customer@${brand.name.toLowerCase()}.pk`
      const epRequest = buildEasypaisaRequest({
        orderId:      result.order.id,
        orderNumber:  result.order.orderNumber,
        amountPKR:    result.total,
        mobileNumber: easypaisaPhone,
        email,
      })
      return NextResponse.json<ApiResponse<{ orderId: string; orderNumber: string; redirectUrl: string; formData: typeof epRequest }>>({
        success: true,
        data: {
          orderId:     result.order.id,
          orderNumber: result.order.orderNumber,
          redirectUrl: process.env.EASYPAISA_API_URL ?? '',
          formData:    epRequest,
        },
      })
    }

    return NextResponse.json<ApiResponse<{ orderId: string; orderNumber: string }>>({
      success: true,
      data: { orderId: result.order.id, orderNumber: result.order.orderNumber },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to place order'
    console.error('[POST /api/orders]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: message },
      { status: 422 }
    )
  }
}