// src/app/(dashboard)/admin/coupons/new/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { ArrowLeft, RefreshCw, Percent, DollarSign } from 'lucide-react'

// ─── Local schema (client-side Zod — dates as strings) ───────────────────────
const formSchema = z.object({
  code:           z.string().min(3, 'At least 3 characters').max(50),
  type:           z.enum(['PERCENTAGE', 'FIXED']),
  value:          z.coerce.number().positive('Must be positive'),
  minOrderAmount: z.coerce.number().positive().optional().or(z.literal('')),
  maxDiscount:    z.coerce.number().positive().optional().or(z.literal('')),
  usageLimit:     z.coerce.number().int().positive().optional().or(z.literal('')),
  expiresAt:      z.string().optional().or(z.literal('')),
  isActive:       z.boolean().default(true),
}).refine((d) => !(d.type === 'PERCENTAGE' && Number(d.value) > 100), {
  message: 'Percentage cannot exceed 100%',
  path:    ['value'],
})

type FormValues = z.infer<typeof formSchema>

function generateCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

export default function NewCouponPage() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      code:     '',
      type:     'PERCENTAGE',
      value:    undefined,
      isActive: true,
    },
  })

  const selectedType = watch('type')

  async function onSubmit(values: FormValues) {
    setSaving(true)
    try {
      const payload = {
        code:           values.code.trim().toUpperCase(),
        type:           values.type,
        value:          Number(values.value),
        minOrderAmount: values.minOrderAmount ? Number(values.minOrderAmount) : null,
        maxDiscount:    values.maxDiscount    ? Number(values.maxDiscount)    : null,
        usageLimit:     values.usageLimit     ? Number(values.usageLimit)     : null,
        expiresAt:      values.expiresAt      ? new Date(values.expiresAt).toISOString() : null,
        isActive:       values.isActive,
      }

      const res  = await fetch('/api/admin/coupons', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload),
      })
      const json = await res.json()

      if (json.success) {
        toast.success(`Coupon "${payload.code}" created`)
        router.push('/admin/coupons')
      } else {
        toast.error(json.error ?? 'Failed to create coupon')
      }
    } catch {
      toast.error('Network error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-4 md:p-6 pt-16 lg:pt-6 max-w-2xl space-y-4">

      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/admin/coupons" className="text-gray-400 hover:text-brand transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-lg font-bold text-gray-900">New Coupon</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

        {/* Code */}
        <div className="bg-white border border-surface-border rounded p-4 space-y-3">
          <h2 className="text-sm font-bold text-gray-900 border-b pb-2">Coupon Code</h2>

          <div>
            <label className="text-xs font-semibold text-gray-700 mb-1 block">Code *</label>
            <div className="flex gap-2">
              <input
                {...register('code')}
                placeholder="e.g. SUMMER25"
                className="flex-1 border border-surface-border rounded-sm px-3 py-2 text-sm uppercase focus:outline-none focus:border-brand font-mono"
                onChange={(e) => setValue('code', e.target.value.toUpperCase())}
              />
              <button
                type="button"
                onClick={() => setValue('code', generateCode())}
                className="flex items-center gap-1.5 border border-surface-border text-gray-600 text-xs font-semibold px-3 py-2 rounded-sm hover:border-brand hover:text-brand transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Auto-Generate
              </button>
            </div>
            {errors.code && <p className="text-xs text-red-500 mt-1">{errors.code.message}</p>}
          </div>
        </div>

        {/* Type & Value */}
        <div className="bg-white border border-surface-border rounded p-4 space-y-3">
          <h2 className="text-sm font-bold text-gray-900 border-b pb-2">Discount</h2>

          {/* Type radio */}
          <div>
            <label className="text-xs font-semibold text-gray-700 mb-2 block">Type *</label>
            <div className="flex gap-2">
              {(['PERCENTAGE', 'FIXED'] as const).map((t) => (
                <label
                  key={t}
                  className={`flex-1 flex items-center justify-center gap-2 border rounded-sm py-2.5 cursor-pointer transition-colors text-xs font-semibold ${
                    selectedType === t
                      ? 'border-brand bg-brand-muted text-brand'
                      : 'border-surface-border text-gray-600 hover:border-brand'
                  }`}
                >
                  <input
                    type="radio"
                    value={t}
                    {...register('type')}
                    className="sr-only"
                  />
                  {t === 'PERCENTAGE' ? (
                    <><Percent className="w-3.5 h-3.5" /> Percentage</>
                  ) : (
                    <><DollarSign className="w-3.5 h-3.5" /> Fixed Amount</>
                  )}
                </label>
              ))}
            </div>
          </div>

          {/* Value */}
          <div>
            <label className="text-xs font-semibold text-gray-700 mb-1 block">
              {selectedType === 'PERCENTAGE' ? 'Discount Percentage *' : 'Discount Amount (Rs.) *'}
            </label>
            <div className="relative">
              <input
                {...register('value', { valueAsNumber: true })}
                type="number"
                step={selectedType === 'PERCENTAGE' ? '1' : '1'}
                min="1"
                max={selectedType === 'PERCENTAGE' ? '100' : undefined}
                placeholder={selectedType === 'PERCENTAGE' ? '25' : '500'}
                className="border border-surface-border rounded-sm px-3 py-2 text-sm w-full focus:outline-none focus:border-brand pr-10"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-semibold">
                {selectedType === 'PERCENTAGE' ? '%' : 'Rs.'}
              </span>
            </div>
            {errors.value && <p className="text-xs text-red-500 mt-1">{errors.value.message}</p>}
          </div>

          {/* Max discount — only for PERCENTAGE */}
          {selectedType === 'PERCENTAGE' && (
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">
                Max Discount (Rs.) <span className="text-gray-400 font-normal">— optional</span>
              </label>
              <input
                {...register('maxDiscount', { valueAsNumber: true })}
                type="number"
                min="1"
                placeholder="e.g. 2000"
                className="border border-surface-border rounded-sm px-3 py-2 text-sm w-full focus:outline-none focus:border-brand"
              />
              <p className="text-xs text-gray-400 mt-1">Cap the discount at this amount</p>
              {errors.maxDiscount && <p className="text-xs text-red-500 mt-1">{errors.maxDiscount.message}</p>}
            </div>
          )}
        </div>

        {/* Restrictions */}
        <div className="bg-white border border-surface-border rounded p-4 space-y-3">
          <h2 className="text-sm font-bold text-gray-900 border-b pb-2">Restrictions</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">
                Min Order Amount (Rs.) <span className="text-gray-400 font-normal">— optional</span>
              </label>
              <input
                {...register('minOrderAmount', { valueAsNumber: true })}
                type="number"
                min="1"
                placeholder="e.g. 3000"
                className="border border-surface-border rounded-sm px-3 py-2 text-sm w-full focus:outline-none focus:border-brand"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">
                Usage Limit <span className="text-gray-400 font-normal">— optional</span>
              </label>
              <input
                {...register('usageLimit', { valueAsNumber: true })}
                type="number"
                min="1"
                placeholder="e.g. 100 (blank = unlimited)"
                className="border border-surface-border rounded-sm px-3 py-2 text-sm w-full focus:outline-none focus:border-brand"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700 mb-1 block">
              Expires On <span className="text-gray-400 font-normal">— optional</span>
            </label>
            <input
              {...register('expiresAt')}
              type="date"
              min={new Date().toISOString().split('T')[0]}
              className="border border-surface-border rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-brand"
            />
          </div>
        </div>

        {/* Status */}
        <div className="bg-white border border-surface-border rounded p-4">
          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-gray-900">Active</p>
              <p className="text-xs text-gray-400">Customers can use this coupon immediately</p>
            </div>
            <div className="relative">
              <input
                type="checkbox"
                {...register('isActive')}
                defaultChecked
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-gray-200 rounded-full peer peer-checked:bg-brand transition-colors cursor-pointer" />
              <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4 shadow-sm" />
            </div>
          </label>
        </div>

        {/* Submit */}
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="bg-brand text-white text-sm font-semibold px-5 py-2 rounded-sm hover:bg-brand-dark transition-colors disabled:opacity-50"
          >
            {saving ? 'Creating...' : 'Create Coupon'}
          </button>
          <Link
            href="/admin/coupons"
            className="border border-surface-border text-gray-600 text-sm font-semibold px-5 py-2 rounded-sm hover:border-brand hover:text-brand transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}