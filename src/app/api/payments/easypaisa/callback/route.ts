// src/app/api/payments/easypaisa/callback/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyEasypaisaCallback } from '@/lib/payments/easypaisa'

// Easypaisa uses GET for its callback
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const params: Record<string, string> = {}
    request.nextUrl.searchParams.forEach((v, k) => { params[k] = v })

    const orderNumber   = params['orderRefNumber'] ?? ''
    const responseCode  = params['responseCode']   ?? ''
    const transactionId = params['transactionId']  ?? ''

    if (!orderNumber) {
      return NextResponse.redirect(
        new URL('/checkout/success?error=missing_order', request.url)
      )
    }

    const order = await db.order.findUnique({
      where:  { orderNumber },
      select: { id: true, paymentStatus: true },
    })

    if (!order) {
      return NextResponse.redirect(
        new URL('/checkout/success?error=order_not_found', request.url)
      )
    }

    // Idempotency check
    if (order.paymentStatus === 'PAID') {
      return NextResponse.redirect(
        new URL(`/checkout/success?orderId=${order.id}`, request.url)
      )
    }

    // Verify callback
    const isValid   = verifyEasypaisaCallback(params)
    const isSuccess = responseCode === '0000' && isValid

    if (isSuccess) {
      await db.$transaction(async (tx) => {
        await tx.order.update({
          where: { id: order.id },
          data: {
            paymentStatus:    'PAID',
            status:           'CONFIRMED',
            easypaisaOrderId: transactionId,
          },
        })
        await tx.orderStatusHistory.create({
          data: {
            orderId: order.id,
            status:  'CONFIRMED',
            note:    `Easypaisa payment confirmed. TxnId: ${transactionId}`,
          },
        })
      })

      return NextResponse.redirect(
        new URL(`/checkout/success?orderId=${order.id}`, request.url)
      )
    } else {
      await db.order.update({
        where: { id: order.id },
        data:  { paymentStatus: 'FAILED' },
      })

      return NextResponse.redirect(
        new URL(`/checkout/success?orderId=${order.id}&error=payment_failed`, request.url)
      )
    }
  } catch (error) {
    console.error('[Easypaisa callback]', error)
    return NextResponse.redirect(
      new URL('/checkout?error=payment_error', request.url)
    )
  }
}

// Also handle POST (some Easypaisa integrations use POST)
export async function POST(request: NextRequest): Promise<NextResponse> {
  const url = new URL(request.url)
  try {
    const body = await request.text()
    new URLSearchParams(body).forEach((v, k) => { url.searchParams.set(k, v) })
  } catch { /* ignore */ }

  // Delegate to GET handler logic
  const getRequest = new NextRequest(url, { method: 'GET' })
  return GET(getRequest)
}