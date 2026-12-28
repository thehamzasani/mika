// src/app/(shop)/checkout/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { ShoppingBag, MapPin, Truck, CreditCard, CheckCircle, ChevronDown, ChevronUp } from 'lucide-react'
import { toast } from 'sonner'
import { useCartStore } from '@/store/cartStore'
import { AddressStep } from '@/components/checkout/AddressStep'
import { ShippingStep } from '@/components/checkout/ShippingStep'
import { PaymentStep } from '@/components/checkout/PaymentStep'
import { OrderSummary } from '@/components/checkout/OrderSummary'
import type { ShippingAddress } from '@/types'

interface DeliveryInfo {
    fee: number
    isFree: boolean
    label: string
    daysMin: number
    daysMax: number
    estimatedDelivery: string
    codAvailable: boolean
    codNote: string | null
    freeThreshold: number
}

type Step = 1 | 2 | 3

const STEPS = [
    { id: 1, label: 'Address', icon: MapPin },
    { id: 2, label: 'Shipping', icon: Truck },
    { id: 3, label: 'Payment', icon: CreditCard },
]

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

export default function CheckoutPage() {
    const { data: session, status } = useSession()
    const router = useRouter()

    const items = useCartStore((s) => s.items)
    const subtotal = useCartStore((s) => s.subtotal())
    const total = useCartStore((s) => s.total())
    const clearCart = useCartStore((s) => s.clearCart)

    const [step, setStep] = useState<Step>(1)
    const [summaryOpen, setSummaryOpen] = useState(false)
    const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([])
    const [addressLoading, setAddressLoading] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)

    // State carried through steps
    const [shippingAddress, setShippingAddress] = useState<ShippingAddress | null>(null)
    const [deliveryInfo, setDeliveryInfo] = useState<DeliveryInfo | null>(null)
    const [shippingFee, setShippingFee] = useState(0)
    const [isFreeDelivery, setIsFreeDelivery] = useState(false)
    const [codAvailable, setCodAvailable] = useState(true)

    // Redirect if cart is empty or not authenticated
    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login?callbackUrl=/checkout')
        }
    }, [status, router])

    useEffect(() => {
        if (items.length === 0 && status === 'authenticated') {
            router.push('/products')
        }
    }, [items, status, router])

    // Load saved addresses
    useEffect(() => {
        if (!session?.user?.id) return
        setAddressLoading(true)
        fetch('/api/account/addresses')
            .then((r) => r.json())
            .then((d) => {
                if (d.success) setSavedAddresses(d.data ?? [])
            })
            .catch(() => { })
            .finally(() => setAddressLoading(false))
    }, [session])

    function handleAddressNext(address: ShippingAddress, delivery: DeliveryInfo) {
        setShippingAddress(address)
        setDeliveryInfo(delivery)
        setStep(2)
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    function handleShippingNext(fee: number, isFree: boolean, codOk: boolean) {
        setShippingFee(fee)
        setIsFreeDelivery(isFree)
        setCodAvailable(codOk)
        setStep(3)
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    async function handlePaymentNext(method: string, extra?: Record<string, string>) {
        if (!shippingAddress) return

        setIsSubmitting(true)

        const appliedCoupon = useCartStore.getState().appliedCoupon
        const storeItems = useCartStore.getState().items
        try {
            const body = {
                shippingAddress,
                paymentMethod: method,
                province: shippingAddress.province,
                couponCode: appliedCoupon?.code,
                jazzCashPhone: extra?.jazzCashPhone,
                easypaisaPhone: extra?.easypaisaPhone,
                paymentProofImage: extra?.paymentProofImage,
                // Send cart items as fallback if DB cart is empty
                cartItems: storeItems.map((item) => ({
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
                toast.error(data.error ?? 'Failed to place order. Please try again.')
                return
            }

            // For JazzCash: redirect to payment URL
            if (method === 'JAZZCASH' && data.data.redirectUrl) {
                window.location.href = data.data.redirectUrl
                return
            }

            // For Easypaisa: redirect to hosted checkout
            if (method === 'EASYPAISA' && data.data.redirectUrl) {
                window.location.href = data.data.redirectUrl
                return
            }

            // COD or HBL: go to success page
            clearCart()
            router.push(`/checkout/success?orderId=${data.data.orderId}`)
        } catch {
            toast.error('Something went wrong. Please try again.')
        } finally {
            setIsSubmitting(false)
        }
    }

    if (status === 'loading' || addressLoading) {
        return (
            <main className="bg-surface-page min-h-screen pb-16 md:pb-0 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-xs text-gray-500">Loading checkout...</p>
                </div>
            </main>
        )
    }

    if (items.length === 0) return null

    return (
        <main className="bg-surface-page min-h-screen pb-16 md:pb-0">
            <div className="max-w-screen-xl mx-auto px-3 md:px-6 lg:px-8 py-4">
                {/* Header */}
                <div className="flex items-center gap-2 mb-4">
                    <ShoppingBag className="w-5 h-5 text-brand" />
                    <h1 className="text-base font-bold text-gray-900">Checkout</h1>
                </div>

                {/* Step indicator */}
                <div className="flex items-center gap-0 mb-6">
                    {STEPS.map((s, i) => {
                        const isCompleted = step > s.id
                        const isActive = step === s.id
                        const Icon = s.icon

                        return (
                            <div key={s.id} className="flex items-center flex-1 last:flex-none">
                                <div
                                    className={`flex items-center gap-1.5 px-2 py-1.5 rounded text-xs font-semibold transition-colors ${isActive
                                            ? 'bg-brand text-white'
                                            : isCompleted
                                                ? 'bg-green-50 text-green-700 border border-green-200'
                                                : 'bg-white text-gray-400 border border-surface-border'
                                        }`}
                                >
                                    {isCompleted ? (
                                        <CheckCircle className="w-3.5 h-3.5" />
                                    ) : (
                                        <Icon className="w-3.5 h-3.5" />
                                    )}
                                    <span className="hidden sm:block">{s.label}</span>
                                    <span className="sm:hidden">{s.id}</span>
                                </div>
                                {i < STEPS.length - 1 && (
                                    <div
                                        className={`flex-1 h-px mx-1 ${step > s.id ? 'bg-green-300' : 'bg-surface-border'
                                            }`}
                                    />
                                )}
                            </div>
                        )
                    })}
                </div>

                <div className="flex flex-col lg:flex-row gap-4">
                    {/* Form area */}
                    <div className="flex-1 min-w-0">
                        <div className="bg-white border border-surface-border rounded p-4">
                            {step === 1 && (
                                <AddressStep
                                    savedAddresses={savedAddresses}
                                    onNext={handleAddressNext}
                                />
                            )}
                            {step === 2 && shippingAddress && deliveryInfo && (
                                <ShippingStep
                                    address={shippingAddress}
                                    delivery={deliveryInfo}
                                    subtotal={subtotal}
                                    onNext={handleShippingNext}
                                    onBack={() => setStep(1)}
                                />
                            )}
                            {step === 3 && (
                                <PaymentStep
                                    codAvailable={codAvailable}
                                    totalAmount={total + shippingFee}
                                    onNext={handlePaymentNext}
                                    onBack={() => setStep(2)}
                                    isSubmitting={isSubmitting}
                                />
                            )}
                        </div>
                    </div>

                    {/* Order summary — desktop: sticky sidebar, mobile: collapsible */}
                    <div className="w-full lg:w-[340px] flex-shrink-0">
                        {/* Mobile accordion */}
                        <div className="lg:hidden">
                            <button
                                type="button"
                                onClick={() => setSummaryOpen(!summaryOpen)}
                                className="w-full flex items-center justify-between bg-white border border-surface-border rounded px-4 py-3 text-sm font-semibold text-gray-900"
                            >
                                <span>Order Summary ({items.length} items)</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-brand font-bold">
                                        Rs. {Math.round(total + shippingFee).toLocaleString('en-PK')}
                                    </span>
                                    {summaryOpen ? (
                                        <ChevronUp className="w-4 h-4 text-gray-400" />
                                    ) : (
                                        <ChevronDown className="w-4 h-4 text-gray-400" />
                                    )}
                                </div>
                            </button>
                            {summaryOpen && (
                                <div className="mt-2">
                                    <OrderSummary
                                        shippingFee={shippingFee}
                                        isFreeDelivery={isFreeDelivery}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Desktop sticky */}
                        <div className="hidden lg:block sticky top-4">
                            <OrderSummary
                                shippingFee={shippingFee}
                                isFreeDelivery={isFreeDelivery}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </main>
    )
}