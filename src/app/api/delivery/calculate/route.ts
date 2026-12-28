// src/app/api/delivery/calculate/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

const calculateSchema = z.object({
  province: z.string().min(1),
  subtotal: z.coerce.number().min(0),
})

interface DeliveryCalculation {
  fee: number
  isFree: boolean
  label: string
  daysMin: number
  daysMax: number
  estimatedDelivery: string
  codAvailable: boolean
  codDisabledReason: string | null
  codNote: string | null
  freeThreshold: number
  freeEnabled: boolean
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const params = {
      province: request.nextUrl.searchParams.get('province') ?? '',
      subtotal: request.nextUrl.searchParams.get('subtotal') ?? '0',
    }

    const parsed = calculateSchema.safeParse(params)
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'province and subtotal are required' },
        { status: 400 }
      )
    }

    const { province, subtotal } = parsed.data

    // Fetch all needed data in parallel
    const [zone, settings, codSettings] = await Promise.all([
      db.deliveryZone.findUnique({
        where: { province },
        select: {
          fee: true,
          daysMin: true,
          daysMax: true,
          codEnabled: true,
          isActive: true,
          zone: true,
        },
      }),
      db.deliverySettings.findFirst({
        select: {
          freeThreshold: true,
          freeEnabled: true,
          deliveryLabel: true,
        },
      }),
      db.codSettings.findFirst({
        select: {
          enabled: true,
          maxOrderAmount: true,
          customerNote: true,
          extraFee: true,
        },
      }),
    ])

    if (!zone || !zone.isActive) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: `Delivery is not available to ${province}` },
        { status: 422 }
      )
    }

    const freeThreshold = settings ? Number(settings.freeThreshold) : 5000
    const freeEnabled   = settings?.freeEnabled ?? true
    const deliveryLabel = settings?.deliveryLabel ?? 'Standard Delivery'

    const isFree = freeEnabled && subtotal >= freeThreshold
    const baseFee = Number(zone.fee)
    const codExtraFee = codSettings ? Number(codSettings.extraFee) : 0
    const fee = isFree ? 0 : baseFee

    // Determine COD availability and reason if not available
    let codAvailable = false
    let codDisabledReason: string | null = null

    if (!codSettings?.enabled) {
      codDisabledReason = 'Cash on Delivery is currently unavailable'
    } else if (!zone.codEnabled) {
      codDisabledReason = `COD is not available for deliveries to ${province}`
    } else if (
      codSettings.maxOrderAmount !== null &&
      codSettings.maxOrderAmount !== undefined &&
      subtotal > Number(codSettings.maxOrderAmount)
    ) {
      codDisabledReason = `Cash on Delivery is not available for orders above Rs. ${Number(codSettings.maxOrderAmount).toLocaleString('en-PK')}. Please contact us for assistance.`
    } else {
      codAvailable = true
    }

    const data: DeliveryCalculation = {
      fee: fee + (codExtraFee > 0 && codAvailable ? 0 : 0), // extra fee applied at order creation
      isFree,
      label: deliveryLabel,
      daysMin: zone.daysMin,
      daysMax: zone.daysMax,
      estimatedDelivery: `${zone.daysMin}–${zone.daysMax} business days`,
      codAvailable,
      codDisabledReason,
      codNote: codSettings?.customerNote ?? null,
      freeThreshold,
      freeEnabled,
    }

    return NextResponse.json<ApiResponse<DeliveryCalculation>>({
      success: true,
      data,
    })
  } catch (error) {
    console.error('[GET /api/delivery/calculate]', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'Failed to calculate delivery' },
      { status: 500 }
    )
  }
}