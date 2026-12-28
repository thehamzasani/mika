// src/lib/emails.ts
import { db } from '@/lib/db'
import { sendEmail } from '@/lib/resend'
import { WelcomeEmail } from '@/emails/WelcomeEmail'
import { OrderConfirmationEmail } from '@/emails/OrderConfirmationEmail'
import { BankTransferInstructionsEmail } from '@/emails/BankTransferInstructionsEmail'
import { OrderShippedEmail } from '@/emails/OrderShippedEmail'
import { OrderDeliveredEmail } from '@/emails/OrderDeliveredEmail'
import { OrderCancelledEmail } from '@/emails/OrderCancelledEmail'
import React from 'react'
import { brand } from '@/config/brand'

// ─── Type helpers ──────────────────────────────────────────────────────────────

async function logEmailFailure({
  type,
  recipient,
  orderId,
  error,
}: {
  type: string
  recipient: string
  orderId?: string
  error: string
}) {
  try {
    await db.emailLog.create({
      data: { type, recipient, orderId, status: 'FAILED', error },
    })
  } catch {
    // silent — never cascade email log failures
  }
}

async function logEmailSuccess({
  type,
  recipient,
  orderId,
}: {
  type: string
  recipient: string
  orderId?: string
}) {
  try {
    await db.emailLog.create({
      data: { type, recipient, orderId, status: 'SENT' },
    })
  } catch {
    // silent
  }
}

// ─── Welcome Email ─────────────────────────────────────────────────────────────

export async function sendWelcomeEmail(user: {
  name: string | null
  email: string
}): Promise<void> {
  const result = await sendEmail({
    to: user.email,
    subject: `Welcome to ${brand.name}!`,
    react: React.createElement(WelcomeEmail, {
      name: user.name ?? 'there',
      email: user.email,
    }),
  })

  if (!result.success) {
    await logEmailFailure({
      type: 'WELCOME',
      recipient: user.email,
      error: result.error ?? 'Unknown error',
    })
  } else {
    await logEmailSuccess({ type: 'WELCOME', recipient: user.email })
  }
}

// ─── Order Confirmation ────────────────────────────────────────────────────────

export async function sendOrderConfirmation(order: {
  id: string
  orderNumber: string
  subtotal: number | { toNumber(): number }
  discount: number | { toNumber(): number }
  shippingCost: number | { toNumber(): number }
  total: number | { toNumber(): number }
  paymentMethod: string
  shippingAddress: unknown
  items: Array<{
    name: string
    sku: string
    quantity: number
    price: number | { toNumber(): number }
    total: number | { toNumber(): number }
    variantId?: string | null
  }>
  user?: { name: string | null; email: string } | null
  guestEmail?: string | null
}): Promise<void> {
  const recipientEmail = order.user?.email ?? order.guestEmail
  if (!recipientEmail) return

  const toNum = (v: unknown) =>
    typeof v === 'object' && v !== null && 'toNumber' in v
      ? (v as { toNumber(): number }).toNumber()
      : Number(v)

  const address = order.shippingAddress as {
    fullName: string
    phone: string
    street: string
    city: string
    province: string
    postalCode?: string | null
    country: string
  }

  const result = await sendEmail({
    to: recipientEmail,
    subject: `Order confirmed — ${order.orderNumber}`,
    react: React.createElement(OrderConfirmationEmail, {
      orderNumber: order.orderNumber,
      orderId: order.id,
      customerName: order.user?.name ?? address.fullName ?? 'Customer',
      items: order.items.map((i) => ({
        name: i.name,
        sku: i.sku,
        quantity: i.quantity,
        price: toNum(i.price),
        total: toNum(i.total),
      })),
      subtotal: toNum(order.subtotal),
      discount: toNum(order.discount),
      shippingCost: toNum(order.shippingCost),
      total: toNum(order.total),
      shippingAddress: address,
      paymentMethod: order.paymentMethod,
    }),
  })

  if (!result.success) {
    await logEmailFailure({
      type: 'ORDER_CONFIRMATION',
      recipient: recipientEmail,
      orderId: order.id,
      error: result.error ?? 'Unknown error',
    })
  } else {
    await logEmailSuccess({
      type: 'ORDER_CONFIRMATION',
      recipient: recipientEmail,
      orderId: order.id,
    })
  }
}

// ─── Bank Transfer Instructions ────────────────────────────────────────────────

export async function sendBankTransferInstructions(order: {
  id: string
  orderNumber: string
  total: number | { toNumber(): number }
  user?: { name: string | null; email: string } | null
  guestEmail?: string | null
}): Promise<void> {
  const recipientEmail = order.user?.email ?? order.guestEmail
  if (!recipientEmail) return

  const toNum = (v: unknown) =>
    typeof v === 'object' && v !== null && 'toNumber' in v
      ? (v as { toNumber(): number }).toNumber()
      : Number(v)

  const bankDetails = {
    accountTitle: process.env.HBL_ACCOUNT_TITLE ?? '',
    accountNumber: process.env.HBL_ACCOUNT_NUMBER ?? '',
    iban: process.env.HBL_IBAN ?? '',
    branchCode: process.env.HBL_BRANCH_CODE ?? '',
    branchName: process.env.HBL_BRANCH_NAME ?? '',
  }

  const result = await sendEmail({
    to: recipientEmail,
    subject: `Bank Transfer Instructions — ${order.orderNumber}`,
    react: React.createElement(BankTransferInstructionsEmail, {
      orderNumber: order.orderNumber,
      orderId: order.id,
      customerName: order.user?.name ?? 'Customer',
      total: toNum(order.total),
      bankDetails,
    }),
  })

  if (!result.success) {
    await logEmailFailure({
      type: 'BANK_TRANSFER_INSTRUCTIONS',
      recipient: recipientEmail,
      orderId: order.id,
      error: result.error ?? 'Unknown error',
    })
  } else {
    await logEmailSuccess({
      type: 'BANK_TRANSFER_INSTRUCTIONS',
      recipient: recipientEmail,
      orderId: order.id,
    })
  }
}

// ─── Order Shipped ─────────────────────────────────────────────────────────────

export async function sendOrderShipped(order: {
  id: string
  orderNumber: string
  trackingNumber: string | null
  user?: { name: string | null; email: string } | null
  guestEmail?: string | null
  deliveryProvince?: string | null
}): Promise<void> {
  const recipientEmail = order.user?.email ?? order.guestEmail
  if (!recipientEmail) return

  const result = await sendEmail({
    to: recipientEmail,
    subject: `Your order ${order.orderNumber} has been shipped!`,
    react: React.createElement(OrderShippedEmail, {
      orderNumber: order.orderNumber,
      orderId: order.id,
      customerName: order.user?.name ?? 'Customer',
      trackingNumber: order.trackingNumber ?? 'TBD',
      estimatedDelivery: '2–7 business days depending on your location',
    }),
  })

  if (!result.success) {
    await logEmailFailure({
      type: 'ORDER_SHIPPED',
      recipient: recipientEmail,
      orderId: order.id,
      error: result.error ?? 'Unknown error',
    })
  } else {
    await logEmailSuccess({
      type: 'ORDER_SHIPPED',
      recipient: recipientEmail,
      orderId: order.id,
    })
  }
}

// ─── Order Delivered ───────────────────────────────────────────────────────────

export async function sendOrderDelivered(order: {
  id: string
  orderNumber: string
  user?: { name: string | null; email: string } | null
  guestEmail?: string | null
  items: Array<{
    productId: string
    name: string
    product: { slug: string }
  }>
}): Promise<void> {
  const recipientEmail = order.user?.email ?? order.guestEmail
  if (!recipientEmail) return

  const result = await sendEmail({
    to: recipientEmail,
    subject: `Order ${order.orderNumber} delivered — Leave a review!`,
    react: React.createElement(OrderDeliveredEmail, {
      orderNumber: order.orderNumber,
      orderId: order.id,
      customerName: order.user?.name ?? 'Customer',
      items: order.items.map((i) => ({
        productId: i.productId,
        name: i.name,
        slug: i.product.slug,
      })),
    }),
  })

  if (!result.success) {
    await logEmailFailure({
      type: 'ORDER_DELIVERED',
      recipient: recipientEmail,
      orderId: order.id,
      error: result.error ?? 'Unknown error',
    })
  } else {
    await logEmailSuccess({
      type: 'ORDER_DELIVERED',
      recipient: recipientEmail,
      orderId: order.id,
    })
  }
}

// ─── Order Cancelled ───────────────────────────────────────────────────────────

export async function sendOrderCancelled(
  order: {
    id: string
    orderNumber: string
    total: number | { toNumber(): number }
    paymentMethod: string
    user?: { name: string | null; email: string } | null
    guestEmail?: string | null
  },
  reason: string
): Promise<void> {
  const recipientEmail = order.user?.email ?? order.guestEmail
  if (!recipientEmail) return

  const toNum = (v: unknown) =>
    typeof v === 'object' && v !== null && 'toNumber' in v
      ? (v as { toNumber(): number }).toNumber()
      : Number(v)

  const result = await sendEmail({
    to: recipientEmail,
    subject: `Order ${order.orderNumber} has been cancelled`,
    react: React.createElement(OrderCancelledEmail, {
      orderNumber: order.orderNumber,
      customerName: order.user?.name ?? 'Customer',
      reason,
      total: toNum(order.total),
      paymentMethod: order.paymentMethod,
    }),
  })

  if (!result.success) {
    await logEmailFailure({
      type: 'ORDER_CANCELLED',
      recipient: recipientEmail,
      orderId: order.id,
      error: result.error ?? 'Unknown error',
    })
  } else {
    await logEmailSuccess({
      type: 'ORDER_CANCELLED',
      recipient: recipientEmail,
      orderId: order.id,
    })
  }
}