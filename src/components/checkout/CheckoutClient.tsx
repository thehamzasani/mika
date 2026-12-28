// src/components/checkout/CheckoutClient.tsx
'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  Loader2,
  Lock,
  MapPin,
  ShoppingBag,
  Truck,
} from 'lucide-react'
import { toast } from 'sonner'
import { useCartStore } from '@/store/cartStore'
import {
  PAKISTAN_PROVINCES,
  type ProvinceValue,
} from '@/lib/constants'
import { formatPrice } from '@/lib/utils'
import { OrderSummary } from './OrderSummary'

interface DeliveryInfo {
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

interface SavedAddress {
  id: string
  label: string
  fullName: string
  phone: string
  street: string
  city: string
  province: string
  postalCode: string | null
  country: string
  isDefault: boolean
}

interface CheckoutNotice {
  id: string
  type: string
  title: string
  message: string
  isDismissible: boolean
}

const PROVINCE_VALUES = PAKISTAN_PROVINCES.map((p) => p.value) as [
  ProvinceValue,
  ...ProvinceValue[],
]

const checkoutFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Enter the parent or guardian name')
    .max(100, 'Name is too long'),
  phone: z
    .string()
    .trim()
    .regex(/^03\d{9}$/, 'Enter a valid Pakistani mobile number (03XXXXXXXXX)'),
  email: z
    .string()
    .trim()
    .email('Enter a valid email address')
    .optional()
    .or(z.literal('')),
  street: z
    .string()
    .trim()
    .min(5, 'Enter house / flat number, street and area')
    .max(200, 'Address is too long'),
  city: z
    .string()
    .trim()
    .min(2, 'Enter your city')
    .max(100, 'City name is too long'),
  province: z
    .string()
    .refine(
      (value) => (PROVINCE_VALUES as string[]).includes(value),
      'Select your province'
    ),
  postalCode: z
    .string()
    .trim()
    .max(10, 'Postal code is too long')
    .optional()
    .or(z.literal('')),
})

type CheckoutFormValues = z.infer<typeof checkoutFormSchema>

const inputBase =
  'w-full rounded-2xl border bg-white px-4 py-3 text-body-md text-plum placeholder:text-plum/50 transition-colors focus:outline-none focus:ring-2 focus:ring-blush'
const inputOk = 'border-rose-deep/25 focus:border-rose-deep'
const inputError = 'border-status-error focus:border-status-error'

const noticeStyles: Record<string, string> = {
  INFO: 'border-outline-variant bg-white text-plum',
  WARNING: 'border-butter bg-butter-tint text-butter-foreground',
  SUCCESS: 'border-mint bg-mint-tint text-mint-foreground',
  URGENT: 'border-blush bg-blush-tint text-plum',
}

export function CheckoutClient() {
  const router = useRouter()
  const { data: session, status: sessionStatus } = useSession()

  const [mounted, setMounted] = useState(false)
  const items = useCartStore((s) => s.items)
  const subtotal = useCartStore((s) => s.subtotal())
  const total = useCartStore((s) => s.total())

  const [delivery, setDelivery] = useState<DeliveryInfo | null>(null)
  const [deliveryLoading, setDeliveryLoading] = useState(false)
  const [deliveryError, setDeliveryError] = useState<string | null>(null)

  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([])
  const [selectedSavedId, setSelectedSavedId] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [notices, setNotices] = useState<CheckoutNotice[]>([])
  const [dismissedNotices, setDismissedNotices] = useState<string[]>([])

  const {
    register,
    handleSubmit,
    watch,
    getValues,
    reset,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      fullName: '',
      phone: '',
      email: '',
      street: '',
      city: '',
      province: '',
      postalCode: '',
    },
  })

  const watchedProvince = watch('province')
  const isAuthenticated = Boolean(session?.user?.id)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Load checkout notices
  useEffect(() => {
    fetch('/api/notices/checkout')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setNotices(data.data ?? [])
      })
      .catch(() => {})
  }, [])

  // Load saved addresses when signed in (optional convenience)
  useEffect(() => {
    if (!isAuthenticated) {
      setSavedAddresses([])
      return
    }
    fetch('/api/account/addresses')
      .then((r) => r.json())
      .then((data) => {
        if (!data.success) return
        const addresses = (data.data ?? []) as SavedAddress[]
        setSavedAddresses(addresses)
        const preferred = addresses.find((a) => a.isDefault) ?? addresses[0]
        if (preferred && !getValues('fullName')) {
          reset({
            fullName: preferred.fullName ?? '',
            phone: preferred.phone ?? '',
            email: getValues('email') ?? '',
            street: preferred.street,
            city: preferred.city,
            province: preferred.province,
            postalCode: preferred.postalCode ?? '',
          })
          setSelectedSavedId(preferred.id)
        }
      })
      .catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated])

  // Recalculate delivery whenever the province or subtotal changes
  useEffect(() => {
    const validProvince = (PROVINCE_VALUES as string[]).includes(
      watchedProvince
    )
    if (!validProvince) {
      setDelivery(null)
      setDeliveryError(null)
      setDeliveryLoading(false)
      return
    }

    let cancelled = false
    setDeliveryLoading(true)
    setDeliveryError(null)

    fetch(
      `/api/delivery/calculate?province=${encodeURIComponent(watchedProvince)}&subtotal=${subtotal}`
    )
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return
        if (data.success) {
          setDelivery(data.data as DeliveryInfo)
        } else {
          setDelivery(null)
          setDeliveryError(
            data.error ?? 'Delivery is not available to this province'
          )
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDelivery(null)
          setDeliveryError('Could not check delivery for this province')
        }
      })
      .finally(() => {
        if (!cancelled) setDeliveryLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [watchedProvince, subtotal])

  const effectiveShippingFee = useMemo(() => {
    if (!delivery) return 0
    return delivery.isFree ? 0 : delivery.fee
  }, [delivery])

  const orderTotal = total + effectiveShippingFee
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  function applySavedAddress(id: string) {
    setSelectedSavedId(id)
    if (!id) return
    const address = savedAddresses.find((a) => a.id === id)
    if (!address) return
    reset({
      fullName: address.fullName ?? '',
      phone: address.phone ?? '',
      email: getValues('email') ?? '',
      street: address.street,
      city: address.city,
      province: address.province,
      postalCode: address.postalCode ?? '',
    })
  }

  async function onSubmit(values: CheckoutFormValues) {
    if (!delivery) {
      toast.error('Please select a delivery province')
      return
    }
    if (!delivery.codAvailable) {
      toast.error(
        delivery.codDisabledReason ??
          'Cash on Delivery is not available for this order'
      )
      return
    }

    setIsSubmitting(true)
    try {
      const store = useCartStore.getState()
      const body = {
        shippingAddress: {
          label: 'Home',
          fullName: values.fullName,
          phone: values.phone,
          street: values.street,
          city: values.city,
          province: values.province as ProvinceValue,
          postalCode: values.postalCode?.trim() || null,
          country: 'Pakistan',
        },
        paymentMethod: 'COD',
        province: values.province,
        couponCode: store.appliedCoupon?.code,
        guestEmail: values.email?.trim() || undefined,
        guestPhone: values.phone,
        notes: store.giftNote?.trim() || undefined,
        cartItems: store.items.map((item) => ({
          productId: item.productId,
          variantId: item.variantId ?? null,
          quantity: item.quantity,
          priceSnapshot: item.priceSnapshot,
          name: item.name,
        })),
      }

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()

      if (!res.ok || !data.success) {
        toast.error(
          data.error ?? 'Could not place your order. Please try again.'
        )
        return
      }

      store.clearCart()
      toast.success('Order placed successfully')
      router.push(`/checkout/success?orderId=${data.data.orderId}`)
    } catch {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!mounted || sessionStatus === 'loading') {
    return (
      <div className="mx-auto max-w-container px-5 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <div className="h-4 w-48 animate-pulse rounded-full bg-white/80" />
        <div className="mt-4 h-10 w-56 animate-pulse rounded-full bg-white/80" />
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="flex flex-col gap-10">
            <div className="h-48 animate-pulse rounded-2xl bg-white shadow-soft" />
            <div className="h-56 animate-pulse rounded-2xl bg-white shadow-soft" />
          </div>
          <div className="h-80 animate-pulse rounded-2xl bg-blush-tint/60" />
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-container px-5 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-body-md text-plum/80"
        >
          <Link
            href="/"
            className="rounded-sm transition-colors hover:text-rose-deep hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Home
          </Link>
          <span aria-hidden="true" className="text-plum/50">
            /
          </span>
          <Link
            href="/bag"
            className="rounded-sm transition-colors hover:text-rose-deep hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Shopping Bag
          </Link>
          <span aria-hidden="true" className="text-plum/50">
            /
          </span>
          <span className="font-semibold text-rose-deep" aria-current="page">
            Checkout
          </span>
        </nav>

        <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-outline-variant bg-white px-5 py-14 text-center shadow-soft">
          <span className="inline-flex size-16 items-center justify-center rounded-full bg-blush-tint text-plum">
            <ShoppingBag className="size-8" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-heading text-headline-md font-semibold text-plum">
            Your bag is empty
          </h1>
          <p className="mt-2 max-w-sm text-pretty text-body-md text-muted-foreground">
            Add a frock or two to your bag before heading to checkout.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-rose-deep px-6 py-3 text-label-lg text-white shadow-sm transition-colors duration-150 hover:bg-plum focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream active:scale-95"
          >
            Browse frocks
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-container px-5 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-body-md text-plum/80"
      >
        <Link
          href="/"
          className="rounded-sm transition-colors hover:text-rose-deep hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Home
        </Link>
        <span aria-hidden="true" className="text-plum/50">
          /
        </span>
        <Link
          href="/bag"
          className="rounded-sm transition-colors hover:text-rose-deep hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Shopping Bag
        </Link>
        <span aria-hidden="true" className="text-plum/50">
          /
        </span>
        <span className="font-semibold text-rose-deep" aria-current="page">
          Checkout
        </span>
      </nav>

      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <h1 className="font-display text-display-lg-mobile font-semibold text-plum sm:text-[40px] sm:leading-tight">
          Guest Checkout
        </h1>
        <span className="text-body-md text-plum/80">
          No account required · Takes under a minute
        </span>
      </div>

      <form
        id="checkout-form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-6 grid items-start gap-10 sm:mt-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14"
      >
        <div className="flex min-w-0 flex-col gap-9">
          {/* 1. Contact */}
          <section className="flex flex-col gap-4 border-t border-rose-deep/15 pt-6 sm:gap-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-heading text-headline-md font-semibold text-plum">
                1. Contact Information
              </h2>
              {isAuthenticated ? (
                <span className="text-body-sm text-plum/70">
                  Signed in as {session?.user?.email}
                </span>
              ) : (
                <span className="text-body-sm text-plum/70">
                  Checking out as a guest
                </span>
              )}
            </div>

            {savedAddresses.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="saved-address"
                  className="text-title-sm text-plum"
                >
                  Use a saved address
                </label>
                <select
                  id="saved-address"
                  value={selectedSavedId}
                  onChange={(event) => applySavedAddress(event.target.value)}
                  className={`${inputBase} ${inputOk} appearance-none`}
                >
                  <option value="">Enter a new address</option>
                  {savedAddresses.map((address) => (
                    <option key={address.id} value={address.id}>
                      {address.label} — {address.fullName}, {address.city}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="fullName" className="text-title-sm text-plum">
                  Parent&rsquo;s Full Name
                </label>
                <input
                  id="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="e.g., Ayesha Khan"
                  {...register('fullName')}
                  aria-invalid={errors.fullName ? 'true' : undefined}
                  className={`${inputBase} ${
                    errors.fullName ? inputError : inputOk
                  }`}
                />
                {errors.fullName && (
                  <p className="text-xs font-semibold text-status-error">
                    {errors.fullName.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="phone" className="text-title-sm text-plum">
                  Phone / WhatsApp Number
                </label>
                <input
                  id="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="03XXXXXXXXX"
                  {...register('phone')}
                  aria-invalid={errors.phone ? 'true' : undefined}
                  className={`${inputBase} ${
                    errors.phone ? inputError : inputOk
                  }`}
                />
                {errors.phone ? (
                  <p className="text-xs font-semibold text-status-error">
                    {errors.phone.message}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Format: 03XXXXXXXXX — we&rsquo;ll call to confirm your COD
                    order.
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-title-sm text-plum">
                Email Address{' '}
                <span className="font-normal text-plum/65">
                  (optional — for order updates)
                </span>
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="ayesha@example.com"
                {...register('email')}
                aria-invalid={errors.email ? 'true' : undefined}
                className={`${inputBase} ${errors.email ? inputError : inputOk}`}
              />
              {errors.email && (
                <p className="text-xs font-semibold text-status-error">
                  {errors.email.message}
                </p>
              )}
            </div>
          </section>

          {/* 2. Delivery address */}
          <section className="flex flex-col gap-4 border-t border-rose-deep/15 pt-6 sm:gap-5">
            <h2 className="font-heading text-headline-md font-semibold text-plum">
              2. Delivery Address
            </h2>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="street" className="text-title-sm text-plum">
                House / Flat No. &amp; Street Address
              </label>
              <input
                id="street"
                type="text"
                autoComplete="street-address"
                placeholder="House #, Street #, Area"
                {...register('street')}
                aria-invalid={errors.street ? 'true' : undefined}
                className={`${inputBase} ${
                  errors.street ? inputError : inputOk
                }`}
              />
              {errors.street && (
                <p className="text-xs font-semibold text-status-error">
                  {errors.street.message}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="city" className="text-title-sm text-plum">
                  City
                </label>
                <input
                  id="city"
                  type="text"
                  autoComplete="address-level2"
                  placeholder="Lahore"
                  {...register('city')}
                  aria-invalid={errors.city ? 'true' : undefined}
                  className={`${inputBase} ${errors.city ? inputError : inputOk}`}
                />
                {errors.city && (
                  <p className="text-xs font-semibold text-status-error">
                    {errors.city.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="province" className="text-title-sm text-plum">
                  Province
                </label>
                <select
                  id="province"
                  autoComplete="address-level1"
                  {...register('province')}
                  aria-invalid={errors.province ? 'true' : undefined}
                  className={`${inputBase} appearance-none ${
                    errors.province ? inputError : inputOk
                  }`}
                >
                  <option value="">Select province</option>
                  {PAKISTAN_PROVINCES.map((province) => (
                    <option key={province.value} value={province.value}>
                      {province.label}
                    </option>
                  ))}
                </select>
                {errors.province && (
                  <p className="text-xs font-semibold text-status-error">
                    {errors.province.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="postalCode" className="text-title-sm text-plum">
                  Postal Code{' '}
                  <span className="font-normal text-plum/65">(optional)</span>
                </label>
                <input
                  id="postalCode"
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  placeholder="54000"
                  {...register('postalCode')}
                  aria-invalid={errors.postalCode ? 'true' : undefined}
                  className={`${inputBase} tabular-nums ${
                    errors.postalCode ? inputError : inputOk
                  }`}
                />
                {errors.postalCode && (
                  <p className="text-xs font-semibold text-status-error">
                    {errors.postalCode.message}
                  </p>
                )}
              </div>
            </div>

            {/* Delivery calculation feedback */}
            {deliveryLoading && (
              <p className="flex items-center gap-2 text-body-sm text-plum/70">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Checking delivery for your province...
              </p>
            )}

            {deliveryError && !deliveryLoading && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-blush bg-blush-tint/60 px-4 py-3 text-body-sm text-plum">
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0 text-status-error"
                  aria-hidden="true"
                />
                <span>{deliveryError}</span>
              </div>
            )}

            {delivery && !deliveryLoading && (
              <div className="flex flex-col gap-2 rounded-2xl bg-mint-tint px-4 py-3.5 text-body-sm text-mint-foreground sm:px-5">
                <div className="flex items-start gap-2.5">
                  <Truck
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col gap-0.5">
                    <span className="font-bold">
                      {delivery.label} · {delivery.estimatedDelivery}
                    </span>
                    <span className="text-mint-foreground/85">
                      {delivery.isFree || delivery.fee === 0
                        ? 'Free delivery unlocked for this order.'
                        : `Delivery charge for ${watchedProvince}: ${formatPrice(delivery.fee)}`}
                      {delivery.freeThreshold > 0 &&
                        !delivery.isFree &&
                        ` · Free over ${formatPrice(delivery.freeThreshold)}`}
                    </span>
                  </div>
                </div>
                {!delivery.codAvailable && (
                  <div className="flex items-start gap-2 rounded-xl bg-white/70 px-3 py-2 text-plum">
                    <AlertCircle
                      className="mt-0.5 size-4 shrink-0 text-status-error"
                      aria-hidden="true"
                    />
                    <span>
                      {delivery.codDisabledReason ??
                        'Cash on Delivery is not available for this order.'}
                    </span>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* 3. Payment */}
          <section className="flex flex-col gap-4 border-t border-rose-deep/15 pt-6 sm:gap-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-heading text-headline-md font-semibold text-plum">
                3. Payment Method
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-tint px-3 py-1 text-label-sm text-mint-foreground">
                <Lock className="size-3.5" aria-hidden="true" />
                Cash on Delivery only
              </span>
            </div>

            <div
              role="radiogroup"
              aria-label="Payment method"
              className="rounded-2xl border-2 border-rose-deep bg-blush-tint/50 p-5"
            >
              <label className="flex cursor-pointer items-start gap-3.5">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked
                  readOnly
                  className="mt-1 accent-rose-deep"
                />
                <span className="flex flex-col gap-1">
                  <span className="flex items-center gap-2 text-title-sm text-plum">
                    <Banknote
                      className="size-4 text-status-success"
                      aria-hidden="true"
                    />
                    Cash on Delivery (COD)
                  </span>
                  <span className="text-body-md text-plum/85">
                    Pay in cash at your doorstep when your parcel arrives.
                    Please keep the exact amount ready.
                  </span>
                </span>
              </label>
            </div>

            <p className="text-body-sm text-plum/70">
              Online card and wallet payments are coming soon. Cash on Delivery
              is currently the only payment option at checkout.
            </p>

            {delivery?.codNote && delivery?.codAvailable && (
              <div className="flex items-start gap-2.5 rounded-2xl bg-butter-tint px-4 py-3 text-body-sm text-butter-foreground">
                <CheckCircle2
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{delivery.codNote}</span>
              </div>
            )}

            {/* Checkout notices */}
            {notices
              .filter((notice) => !dismissedNotices.includes(notice.id))
              .map((notice) => (
                <div
                  key={notice.id}
                  className={`flex items-start justify-between gap-3 rounded-2xl border p-4 text-body-sm ${
                    noticeStyles[notice.type] ?? noticeStyles.INFO
                  }`}
                >
                  <div>
                    <p className="font-bold">{notice.title}</p>
                    <p className="mt-0.5 leading-relaxed">{notice.message}</p>
                  </div>
                  {notice.isDismissible && (
                    <button
                      type="button"
                      onClick={() =>
                        setDismissedNotices((prev) => [...prev, notice.id])
                      }
                      aria-label="Dismiss notice"
                      className="shrink-0 rounded-full px-1.5 text-current opacity-60 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}

            <p className="text-body-sm text-plum/70">
              By placing this order you agree to our{' '}
              <Link
                href="/terms"
                className="font-semibold text-rose-deep underline underline-offset-2 hover:text-plum"
              >
                Terms
              </Link>{' '}
              and{' '}
              <Link
                href="/privacy-policy"
                className="font-semibold text-rose-deep underline underline-offset-2 hover:text-plum"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </section>
        </div>

        {/* Order summary */}
        <aside className="min-w-0 lg:sticky lg:top-24">
          <OrderSummary
            shippingFee={effectiveShippingFee}
            isFreeDelivery={delivery?.isFree ?? false}
            deliveryKnown={Boolean(delivery)}
          >
            <button
              type="submit"
              disabled={
                isSubmitting ||
                deliveryLoading ||
                !delivery ||
                !delivery.codAvailable
              }
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-rose-deep px-6 py-4 text-label-lg text-white shadow-sm transition-colors duration-150 hover:bg-plum focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-cream active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                  Placing Order...
                </>
              ) : (
                <>
                  <Lock className="size-4" aria-hidden="true" />
                  Place Order — {formatPrice(orderTotal)}
                </>
              )}
            </button>

            <div className="flex flex-col items-center gap-1.5 text-center text-body-sm text-plum/80">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5" aria-hidden="true" />
                {itemCount} {itemCount === 1 ? 'item' : 'items'} · Cash on
                Delivery
              </span>
              <span>Inclusive of all taxes · PKR only</span>
            </div>
          </OrderSummary>
        </aside>
      </form>
    </div>
  )
}
