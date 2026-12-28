// src/app/api/payments/jazzcash/callback/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyJazzCashCallback } from '@/lib/payments/jazzcash'

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // Read raw body as text
    const rawBody = await request.text()

    // Parse URL-encoded params
    const params: Record<string, string> = {}
    new URLSearchParams(rawBody).forEach((v, k) => { params[k] = v })

    const orderNumber = params['pp_BillReference'] ?? ''
    const responseCode = params['pp_ResponseCode'] ?? ''
    const txnRefNo = params['pp_TxnRefNo'] ?? ''

    // Always return 200 to JazzCash
    if (!orderNumber) {
      return new NextResponse('OK', { status: 200 })
    }

    const order = await db.order.findUnique({
      where:  { orderNumber },
      select: { id: true, paymentStatus: true, orderNumber: true },
    })

    if (!order) {
      return new NextResponse('OK', { status: 200 })
    }

    // Idempotency: if already paid, return 200 immediately
    if (order.paymentStatus === 'PAID') {
      return new NextResponse('OK', { status: 200 })
    }

    // Verify hash
    const isValid = verifyJazzCashCallback(params)
    const isSuccess = responseCode === '000' && isValid

    if (isSuccess) {
      await db.$transaction(async (tx) => {
        await tx.order.update({
          where: { id: order.id },
          data: {
            paymentStatus:   'PAID',
            status:          'CONFIRMED',
            jazzcashTxnRefNo: txnRefNo,
          },
        })
        await tx.orderStatusHistory.create({
          data: {
            orderId:  order.id,
            status:   'CONFIRMED',
            note:     `JazzCash payment confirmed. TxnRef: ${txnRefNo}`,
          },
        })
      })
    } else {
      await db.order.update({
        where: { id: order.id },
        data:  { paymentStatus: 'FAILED' },
      })
    }

    return new NextResponse('OK', { status: 200 })
  } catch (error) {
    console.error('[JazzCash callback]', error)
    // Always return 200 to prevent JazzCash retries
    return new NextResponse('OK', { status: 200 })
  }
}