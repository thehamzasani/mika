// src/lib/delivery.ts
import { db } from '@/lib/db'

export interface DeliveryResult {
  fee:               number
  isFree:            boolean
  label:             string
  daysMin:           number
  daysMax:           number
  estimatedDelivery: string
  codAvailable:      boolean
  codNote:           string | null
  codMaxAmount:      number | null
  freeThreshold:     number
}

export async function calculateDelivery(
  province: string,
  subtotalPKR: number
): Promise<DeliveryResult> {
  const [settings, zone, cod] = await Promise.all([
    db.deliverySettings.findFirst({
      select: {
        freeThreshold:  true,
        freeEnabled:    true,
        deliveryLabel:  true,
        defaultDaysMin: true,
        defaultDaysMax: true,
      },
    }),
    db.deliveryZone.findUnique({
      where: { province },
      select: {
        fee:        true,
        daysMin:    true,
        daysMax:    true,
        codEnabled: true,
        isActive:   true,
      },
    }),
    db.codSettings.findFirst({
      select: {
        enabled:             true,
        maxOrderAmount:      true,
        customerNote:        true,
        confirmationRequired: true,
      },
    }),
  ])

  if (!zone || !zone.isActive) {
    throw new Error(`Delivery is not available to ${province}`)
  }

  const freeThreshold = settings ? Number(settings.freeThreshold) : 5000
  const freeEnabled   = settings?.freeEnabled ?? true
  const deliveryLabel = settings?.deliveryLabel ?? 'Standard Delivery'
  const daysMin       = zone.daysMin
  const daysMax       = zone.daysMax

  const isFree = freeEnabled && subtotalPKR >= freeThreshold
  const fee    = isFree ? 0 : Number(zone.fee)

  // COD availability
  let codAvailable = false
  let codNote: string | null = null

  if (!cod?.enabled) {
    codNote = 'Cash on Delivery is currently unavailable'
  } else if (!zone.codEnabled) {
    codNote = `COD is not available for deliveries to ${province}`
  } else if (
    cod.maxOrderAmount !== null &&
    cod.maxOrderAmount !== undefined &&
    subtotalPKR > Number(cod.maxOrderAmount)
  ) {
    codNote = `COD is not available for orders above Rs. ${Number(cod.maxOrderAmount).toLocaleString('en-PK')}. Please use JazzCash, Easypaisa, or Bank Transfer.`
  } else {
    codAvailable = true
    codNote = cod.customerNote ?? null
  }

  return {
    fee,
    isFree,
    label: deliveryLabel,
    daysMin,
    daysMax,
    estimatedDelivery: `${daysMin}–${daysMax} business days`,
    codAvailable,
    codNote,
    codMaxAmount: cod?.maxOrderAmount ? Number(cod.maxOrderAmount) : null,
    freeThreshold,
  }
}