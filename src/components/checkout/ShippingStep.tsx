// src/components/checkout/ShippingStep.tsx
'use client'

import { Truck, Clock, Banknote, AlertCircle, CheckCircle } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { PKR_CURRENCY } from '@/lib/constants'
import type { ShippingAddress } from '@/types'

interface DeliveryInfo {
  fee:               number
  isFree:            boolean
  label:             string
  daysMin:           number
  daysMax:           number
  estimatedDelivery: string
  codAvailable:      boolean
  codNote:           string | null
  freeThreshold:     number
}

interface ShippingStepProps {
  address:      ShippingAddress
  delivery:     DeliveryInfo
  subtotal:     number
  onNext:       (shippingFee: number, isFree: boolean, codAvailable: boolean) => void
  onBack:       () => void
}

export function ShippingStep({
  address,
  delivery,
  subtotal,
  onNext,
  onBack,
}: ShippingStepProps) {
  // Recalculate fee with actual subtotal
  const isFreeWithSubtotal = delivery.freeThreshold > 0 && subtotal >= delivery.freeThreshold
  const effectiveFee = isFreeWithSubtotal ? 0 : delivery.fee

  return (
    <div className="space-y-4">
      <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
        <Truck className="w-4 h-4 text-brand" />
        Shipping Method
      </h2>

      {/* Delivery address recap */}
      <div className="bg-surface-hover border border-surface-border rounded p-3 text-xs">
        <p className="font-semibold text-gray-700 mb-0.5">Delivering to:</p>
        <p className="text-gray-600">
          {address.fullName} · {address.phone}
        </p>
        <p className="text-gray-500">
          {address.street}, {address.city}, {address.province}
        </p>
      </div>

      {/* Shipping option — only one */}
      <div className="border-2 border-brand bg-brand-muted rounded p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-4 h-4 rounded-full border-2 border-brand bg-brand flex items-center justify-center flex-shrink-0">
              <div className="w-1.5 h-1.5 rounded-full bg-white" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-900">{delivery.label}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <Clock className="w-3 h-3 text-gray-400" />
                <span className="text-[10px] text-gray-500">{delivery.estimatedDelivery}</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            {isFreeWithSubtotal || effectiveFee === 0 ? (
              <span className="text-xs font-bold text-green-600">FREE</span>
            ) : (
              <span className="text-xs font-bold text-brand">
                {formatPrice(effectiveFee, PKR_CURRENCY)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Free delivery threshold note */}
      {!isFreeWithSubtotal && delivery.freeThreshold > 0 && (
        <div className="text-[10px] text-gray-500 text-center">
          Add{' '}
          <strong className="text-brand">
            {formatPrice(delivery.freeThreshold - subtotal, PKR_CURRENCY)}
          </strong>{' '}
          more to your cart for free delivery
        </div>
      )}

      {/* COD note */}
      {delivery.codAvailable ? (
        <div className="flex items-start gap-2 bg-green-50 border border-green-200 rounded p-2.5">
          <CheckCircle className="w-3.5 h-3.5 text-green-600 flex-shrink-0 mt-0.5" />
          <p className="text-[10px] text-green-700 font-semibold">
            Cash on Delivery available for {address.province}
          </p>
        </div>
      ) : (
        <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded p-2.5">
          <AlertCircle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-[10px] text-amber-700">
            {delivery.codNote ?? `COD is not available for ${address.province}. Please use JazzCash, Easypaisa, or Bank Transfer.`}
          </p>
        </div>
      )}

      {/* COD confirmation note */}
      {delivery.codAvailable && delivery.codNote && (
        <div className="flex items-start gap-2 text-[10px] text-gray-500">
          <Banknote className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-gray-400" />
          <span>{delivery.codNote}</span>
        </div>
      )}

      {/* CTA */}
      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={onBack}
          className="flex-1 border border-surface-border text-gray-600 font-semibold text-sm py-2.5 rounded-sm hover:bg-surface-hover transition-colors"
        >
          Back
        </button>
        <button
          type="button"
          onClick={() => onNext(effectiveFee, isFreeWithSubtotal || effectiveFee === 0, delivery.codAvailable)}
          className="flex-1 bg-brand hover:bg-brand-dark text-white font-semibold text-sm py-2.5 rounded-sm transition-colors"
        >
          Continue to Payment
        </button>
      </div>
    </div>
  )
}