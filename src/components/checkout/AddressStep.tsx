// src/components/checkout/AddressStep.tsx
'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { MapPin, Plus, Check } from 'lucide-react'
import { addressSchema, type AddressFormData } from '@/lib/validations/order'
import { PAKISTAN_PROVINCES } from '@/lib/constants'
import type { ShippingAddress } from '@/types'

interface SavedAddress {
  id:        string
  label:     string
  fullName:  string
  phone:     string
  street:    string
  city:      string
  province:  string
  postalCode: string | null
  country:   string
  isDefault: boolean
}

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

interface AddressStepProps {
  savedAddresses:  SavedAddress[]
  onNext:          (address: ShippingAddress, delivery: DeliveryInfo) => void
}

export function AddressStep({ savedAddresses, onNext }: AddressStepProps) {
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    savedAddresses.find((a) => a.isDefault)?.id ?? savedAddresses[0]?.id ?? null
  )
  const [showNewForm, setShowNewForm] = useState(savedAddresses.length === 0)
  const [deliveryLoading, setDeliveryLoading] = useState(false)
  const [deliveryInfo, setDeliveryInfo] = useState<DeliveryInfo | null>(null)
  const [deliveryError, setDeliveryError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: { country: 'Pakistan', label: 'Home' },
  })

  const watchedProvince = watch('province')

  async function fetchDelivery(province: string) {
    if (!province) return
    setDeliveryLoading(true)
    setDeliveryError(null)
    try {
      const res = await fetch(
        `/api/delivery/calculate?province=${encodeURIComponent(province)}&subtotal=0`
      )
      const data = await res.json()
      if (data.success) {
        setDeliveryInfo(data.data)
      } else {
        setDeliveryError(data.error ?? 'Delivery not available to this province')
      }
    } catch {
      setDeliveryError('Failed to load delivery info')
    } finally {
      setDeliveryLoading(false)
    }
  }

  async function handleProvinceChange(province: string) {
    await fetchDelivery(province)
  }

  async function handleSelectSavedAddress(addr: SavedAddress) {
    setSelectedAddressId(addr.id)
    setShowNewForm(false)
    await fetchDelivery(addr.province)
  }

  function handleContinueWithSaved() {
    const addr = savedAddresses.find((a) => a.id === selectedAddressId)
    if (!addr || !deliveryInfo) return

    onNext(
      {
        fullName:   addr.fullName,
        phone:      addr.phone,
        street:     addr.street,
        city:       addr.city,
        province:   addr.province as ShippingAddress['province'],
        postalCode: addr.postalCode,
        country:    addr.country,
        label:      addr.label,
      },
      deliveryInfo
    )
  }

  function onNewAddressSubmit(data: AddressFormData) {
    if (!deliveryInfo) return
    onNext(
      {
        fullName:   data.fullName,
        phone:      data.phone,
        street:     data.street,
        city:       data.city,
        province:   data.province,
        postalCode: data.postalCode ?? null,
        country:    data.country,
        label:      data.label,
      },
      deliveryInfo
    )
  }

  const inputCls = (err?: { message?: string }) =>
    `w-full border rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand placeholder:text-gray-400 ${
      err ? 'border-red-400 bg-red-50' : 'border-surface-border bg-white'
    }`

  return (
    <div className="space-y-4">
      <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
        <MapPin className="w-4 h-4 text-brand" />
        Delivery Address
      </h2>

      {/* Saved addresses */}
      {savedAddresses.length > 0 && !showNewForm && (
        <div className="space-y-2">
          {savedAddresses.map((addr) => (
            <button
              key={addr.id}
              type="button"
              onClick={() => handleSelectSavedAddress(addr)}
              className={`w-full text-left border rounded p-3 transition-colors ${
                selectedAddressId === addr.id
                  ? 'border-brand bg-brand-muted'
                  : 'border-surface-border bg-white hover:border-gray-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-gray-900">{addr.label}</span>
                    {addr.isDefault && (
                      <span className="text-[9px] font-bold bg-brand text-white px-1.5 py-0.5 rounded-sm">
                        DEFAULT
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-700 font-semibold">{addr.fullName}</p>
                  <p className="text-xs text-gray-500">{addr.phone}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {addr.street}, {addr.city}, {addr.province}
                    {addr.postalCode ? ` - ${addr.postalCode}` : ''}
                  </p>
                </div>
                {selectedAddressId === addr.id && (
                  <div className="w-5 h-5 bg-brand rounded-full flex items-center justify-center flex-shrink-0">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>
            </button>
          ))}

          <button
            type="button"
            onClick={() => { setShowNewForm(true); setDeliveryInfo(null) }}
            className="w-full flex items-center gap-2 border border-dashed border-gray-300 rounded p-3 text-xs text-brand font-semibold hover:border-brand hover:bg-brand-muted transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add a new address
          </button>

          {/* Delivery info for selected saved address */}
          {deliveryLoading && (
            <div className="text-xs text-gray-400 text-center py-2">
              Checking delivery...
            </div>
          )}
          {deliveryError && (
            <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded p-2.5">
              {deliveryError}
            </div>
          )}
          {deliveryInfo && !deliveryLoading && (
            <div className="bg-green-50 border border-green-200 rounded p-2.5 text-xs text-green-700">
              ✓ {deliveryInfo.isFree ? 'Free delivery' : `Delivery fee: Rs. ${deliveryInfo.fee.toLocaleString('en-PK')}`}
              {' · '}
              {deliveryInfo.estimatedDelivery}
            </div>
          )}

          {selectedAddressId && deliveryInfo && !deliveryLoading && !deliveryError && (
            <button
              type="button"
              onClick={handleContinueWithSaved}
              className="w-full bg-brand hover:bg-brand-dark text-white font-semibold text-sm py-2.5 rounded-sm transition-colors"
            >
              Continue to Shipping
            </button>
          )}
        </div>
      )}

      {/* New address form */}
      {showNewForm && (
        <form onSubmit={handleSubmit(onNewAddressSubmit)} className="space-y-3">
          {savedAddresses.length > 0 && (
            <button
              type="button"
              onClick={() => { setShowNewForm(false); setDeliveryInfo(null) }}
              className="text-xs text-brand font-semibold hover:text-brand-dark"
            >
              ← Use saved address
            </button>
          )}

          {/* Label */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Address Label
            </label>
            <div className="flex gap-2">
              {['Home', 'Office', 'Other'].map((l) => (
                <label key={l} className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    value={l}
                    {...register('label')}
                    className="accent-brand"
                  />
                  <span className="text-xs text-gray-700">{l}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Full name */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              {...register('fullName')}
              placeholder="Muhammad Ali"
              className={inputCls(errors.fullName)}
            />
            {errors.fullName && (
              <p className="mt-1 text-xs text-red-500">{errors.fullName.message}</p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              {...register('phone')}
              type="tel"
              placeholder="03001234567"
              className={inputCls(errors.phone)}
            />
            {errors.phone ? (
              <p className="mt-1 text-xs text-red-500">{errors.phone.message}</p>
            ) : (
              <p className="mt-1 text-[10px] text-gray-400">Format: 03XXXXXXXXX</p>
            )}
          </div>

          {/* Street */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Street Address <span className="text-red-500">*</span>
            </label>
            <input
              {...register('street')}
              placeholder="House #, Street #, Area"
              className={inputCls(errors.street)}
            />
            {errors.street && (
              <p className="mt-1 text-xs text-red-500">{errors.street.message}</p>
            )}
          </div>

          {/* City + Province */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                City <span className="text-red-500">*</span>
              </label>
              <input
                {...register('city')}
                placeholder="Lahore"
                className={inputCls(errors.city)}
              />
              {errors.city && (
                <p className="mt-1 text-xs text-red-500">{errors.city.message}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Province <span className="text-red-500">*</span>
              </label>
              <select
                {...register('province')}
                onChange={(e) => {
                  register('province').onChange(e)
                  handleProvinceChange(e.target.value)
                }}
                className={`w-full border rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-brand bg-white ${
                  errors.province ? 'border-red-400' : 'border-surface-border'
                }`}
              >
                <option value="">Select province</option>
                {PAKISTAN_PROVINCES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
              {errors.province && (
                <p className="mt-1 text-xs text-red-500">{errors.province.message}</p>
              )}
            </div>
          </div>

          {/* Postal code */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Postal Code <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              {...register('postalCode')}
              placeholder="54000"
              className={inputCls(errors.postalCode)}
            />
          </div>

          {/* Delivery info */}
          {deliveryLoading && (
            <div className="text-xs text-gray-400 text-center py-2">
              Checking delivery availability...
            </div>
          )}
          {deliveryError && (
            <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded p-2.5">
              {deliveryError}
            </div>
          )}
          {deliveryInfo && !deliveryLoading && (
            <div className="bg-green-50 border border-green-200 rounded p-2.5 text-xs text-green-700">
              ✓ {deliveryInfo.isFree ? 'Free delivery' : `Delivery fee: Rs. ${deliveryInfo.fee.toLocaleString('en-PK')}`}
              {' · '}
              {deliveryInfo.estimatedDelivery}
            </div>
          )}

          <button
            type="submit"
            disabled={!watchedProvince || !deliveryInfo || deliveryLoading}
            className="w-full bg-brand hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm py-2.5 rounded-sm transition-colors"
          >
            Continue to Shipping
          </button>
        </form>
      )}
    </div>
  )
}