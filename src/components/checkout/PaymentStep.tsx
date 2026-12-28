// src/components/checkout/PaymentStep.tsx
'use client'

import { useState } from 'react'
import { Loader2, Upload, AlertCircle } from 'lucide-react'
import { getEnabledPaymentMethods } from '@/lib/payments'
import { getBankDetails } from '@/lib/payments/hbl'

interface PaymentStepProps {
  codAvailable:       boolean
  totalAmount:        number
  onNext:             (method: string, extra?: Record<string, string>) => void
  onBack:             () => void
  isSubmitting:       boolean
}

export function PaymentStep({
  codAvailable,
  totalAmount,
  onNext,
  onBack,
  isSubmitting,
}: PaymentStepProps) {
  const methods = getEnabledPaymentMethods()
  const [selected, setSelected] = useState<string>(
    codAvailable ? 'COD' : (methods[0]?.id ?? 'COD')
  )
  const [jazzPhone, setJazzPhone]     = useState('')
  const [easyPhone, setEasyPhone]     = useState('')
  const [proofImage, setProofImage]   = useState<string | null>(null)
  const [proofFileName, setProofFileName] = useState<string | null>(null)
  const [uploading, setUploading]     = useState(false)
  const [notices, setNotices]         = useState<{
    id: string; type: string; title: string; message: string; isDismissible: boolean
  }[]>([])
  const [dismissedNotices, setDismissedNotices] = useState<Set<string>>(new Set())
  const [codSettings, setCodSettings] = useState<string | null>(null)

  // Load notices and COD settings on mount
  useState(() => {
    fetch('/api/notices/checkout')
      .then((r) => r.json())
      .then((d) => { if (d.success) setNotices(d.data ?? []) })
      .catch(() => {})

    fetch('/api/delivery/calculate?province=Punjab&subtotal=0')
      .then((r) => r.json())
      .then((d) => { if (d.success) setCodSettings(d.data?.codNote ?? null) })
      .catch(() => {})
  })

  const bankDetails = getBankDetails()

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type and size
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf']
    if (!allowed.includes(file.type)) {
      alert('Please upload an image (JPG, PNG, WebP) or PDF file')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB')
      return
    }

    setUploading(true)
    try {
      // Convert to base64 for now — in production use Uploadthing
      const reader = new FileReader()
      reader.onload = () => {
        setProofImage(reader.result as string)
        setProofFileName(file.name)
        setUploading(false)
      }
      reader.onerror = () => { setUploading(false) }
      reader.readAsDataURL(file)
    } catch {
      setUploading(false)
    }
  }

  function handleSubmit() {
    const extra: Record<string, string> = {}

    if (selected === 'JAZZCASH') {
      if (!jazzPhone || !/^03[0-9]{9}$/.test(jazzPhone)) {
        alert('Please enter a valid JazzCash mobile number (03XXXXXXXXX)')
        return
      }
      extra.jazzCashPhone = jazzPhone
    }

    if (selected === 'EASYPAISA') {
      if (!easyPhone || !/^03[0-9]{9}$/.test(easyPhone)) {
        alert('Please enter a valid Easypaisa mobile number (03XXXXXXXXX)')
        return
      }
      extra.easypaisaPhone = easyPhone
    }

    if (selected === 'HBL_TRANSFER') {
      if (!proofImage) {
        alert('Please upload your payment proof before proceeding')
        return
      }
      extra.paymentProofImage = proofImage
    }

    onNext(selected, extra)
  }

  const noticeStyles: Record<string, string> = {
    INFO:    'bg-blue-50 border-blue-200 text-blue-800',
    WARNING: 'bg-yellow-50 border-yellow-200 text-amber-800',
    SUCCESS: 'bg-green-50 border-green-200 text-green-800',
    URGENT:  'bg-red-50 border-red-200 text-red-800',
  }

  return (
    <div className="space-y-4">
      <h2 className="text-sm font-bold text-gray-900">Payment Method</h2>

      {/* Payment options */}
      <div className="space-y-2">
        {methods.map((method) => {
          const isDisabled = method.id === 'COD' && !codAvailable
          return (
            <div key={method.id}>
              <button
                type="button"
                onClick={() => { if (!isDisabled) setSelected(method.id) }}
                disabled={isDisabled}
                className={`w-full text-left border rounded p-3 transition-colors ${
                  isDisabled
                    ? 'border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed'
                    : selected === method.id
                    ? 'border-brand bg-brand-muted'
                    : 'border-surface-border bg-white hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                      selected === method.id && !isDisabled
                        ? 'border-brand bg-brand'
                        : 'border-gray-300'
                    }`}
                  >
                    {selected === method.id && !isDisabled && (
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </div>
                  <span className="text-lg leading-none">{method.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-semibold text-gray-900">{method.label}</p>
                      {isDisabled && (
                        <span className="text-[9px] text-red-600 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded">
                          Not available
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-gray-500 mt-0.5">{method.description}</p>
                  </div>
                </div>
              </button>

              {/* Expanded content for selected method */}
              {selected === method.id && !isDisabled && (
                <div className="mt-2 ml-6 space-y-3">
                  {/* COD details */}
                  {method.id === 'COD' && codSettings && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded p-3 text-xs text-amber-800">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                        <p>{codSettings}</p>
                      </div>
                    </div>
                  )}

                  {/* JazzCash phone */}
                  {method.id === 'JAZZCASH' && (
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        JazzCash Mobile Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        value={jazzPhone}
                        onChange={(e) => setJazzPhone(e.target.value)}
                        placeholder="03XXXXXXXXX"
                        className="w-full border border-surface-border rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-brand"
                      />
                      <p className="mt-1 text-[10px] text-gray-400">
                        Enter the JazzCash number to charge. You will receive an MPIN prompt.
                      </p>
                    </div>
                  )}

                  {/* Easypaisa phone */}
                  {method.id === 'EASYPAISA' && (
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Easypaisa Mobile Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        value={easyPhone}
                        onChange={(e) => setEasyPhone(e.target.value)}
                        placeholder="03XXXXXXXXX"
                        className="w-full border border-surface-border rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-brand"
                      />
                      <p className="mt-1 text-[10px] text-gray-400">
                        You will be redirected to Easypaisa to complete payment.
                      </p>
                    </div>
                  )}

                  {/* HBL bank transfer */}
                  {method.id === 'HBL_TRANSFER' && (
                    <div className="space-y-3">
                      {/* Bank details */}
                      <div className="bg-blue-50 border border-blue-200 rounded p-3 text-xs">
                        <p className="font-bold text-blue-900 mb-2">Bank Transfer Details</p>
                        <div className="space-y-1 text-blue-800">
                          <div className="flex justify-between">
                            <span className="text-blue-600">Account Title</span>
                            <span className="font-semibold">{bankDetails.accountTitle}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-blue-600">Account #</span>
                            <span className="font-mono font-semibold">{bankDetails.accountNumber}</span>
                          </div>
                          {bankDetails.iban && (
                            <div className="flex justify-between">
                              <span className="text-blue-600">IBAN</span>
                              <span className="font-mono text-[10px]">{bankDetails.iban}</span>
                            </div>
                          )}
                          <div className="flex justify-between">
                            <span className="text-blue-600">Bank</span>
                            <span className="font-semibold">{bankDetails.bankName}</span>
                          </div>
                          {bankDetails.branchName && (
                            <div className="flex justify-between">
                              <span className="text-blue-600">Branch</span>
                              <span className="font-semibold">{bankDetails.branchName}</span>
                            </div>
                          )}
                        </div>
                        <div className="mt-2 pt-2 border-t border-blue-200">
                          <p className="text-blue-700 font-semibold">
                            Transfer exactly: Rs. {Math.round(totalAmount).toLocaleString('en-PK')}
                          </p>
                          <p className="text-[10px] text-blue-600 mt-0.5">
                            Include your order number in the transfer description
                          </p>
                        </div>
                      </div>

                      {/* Upload proof */}
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Upload Payment Proof <span className="text-red-500">*</span>
                        </label>
                        <label className={`flex flex-col items-center justify-center border-2 border-dashed rounded p-4 cursor-pointer transition-colors ${
                          proofImage
                            ? 'border-green-400 bg-green-50'
                            : 'border-gray-300 bg-surface-hover hover:border-brand hover:bg-brand-muted'
                        }`}>
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            onChange={handleFileUpload}
                            className="hidden"
                          />
                          {uploading ? (
                            <Loader2 className="w-5 h-5 animate-spin text-brand" />
                          ) : proofImage ? (
                            <div className="text-center">
                              <p className="text-xs font-semibold text-green-700">✓ Uploaded</p>
                              <p className="text-[10px] text-green-600">{proofFileName}</p>
                            </div>
                          ) : (
                            <div className="text-center">
                              <Upload className="w-5 h-5 text-gray-400 mx-auto mb-1" />
                              <p className="text-xs text-gray-500">Click to upload screenshot/PDF</p>
                              <p className="text-[10px] text-gray-400 mt-0.5">Max 5MB · JPG, PNG, PDF</p>
                            </div>
                          )}
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Checkout notices */}
      {notices.filter((n) => !dismissedNotices.has(n.id)).map((notice) => (
        <div
          key={notice.id}
          className={`border rounded p-3 text-xs ${noticeStyles[notice.type] ?? noticeStyles.INFO}`}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-semibold mb-0.5">{notice.title}</p>
              <p className="leading-relaxed">{notice.message}</p>
            </div>
            {notice.isDismissible && (
              <button
                type="button"
                onClick={() => setDismissedNotices((s) => new Set(Array.from(s).concat(notice.id)))}
                className="text-current opacity-60 hover:opacity-100 flex-shrink-0"
              >
                ×
              </button>
            )}
          </div>
        </div>
      ))}

      {/* CTA */}
      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className="flex-1 border border-surface-border text-gray-600 font-semibold text-sm py-2.5 rounded-sm hover:bg-surface-hover transition-colors disabled:opacity-50"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="flex-1 bg-brand hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm py-2.5 rounded-sm transition-colors flex items-center justify-center gap-2"
        >
          {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {isSubmitting ? 'Placing Order...' : 'Place Order'}
        </button>
      </div>

      <p className="text-[10px] text-gray-400 text-center">
        By placing this order you agree to our{' '}
        <a href="/terms" className="text-brand hover:underline">Terms</a>
        {' '}and{' '}
        <a href="/privacy-policy" className="text-brand hover:underline">Privacy Policy</a>
      </p>
    </div>
  )
}