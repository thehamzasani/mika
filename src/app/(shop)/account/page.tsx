// src/app/(shop)/account/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import {
  User,
  MapPin,
  Lock,
  Plus,
  Trash2,
  Check,
  Loader2,
  Star,
} from 'lucide-react'
import { PAKISTAN_PROVINCES } from '@/lib/constants'

// ── Schemas ──────────────────────────────────────────────────────────────────

const profileSchema = z.object({
  name: z.string().min(2).max(60),
  phone: z
    .string()
    .regex(/^03[0-9]{9}$/, 'Phone must be in format 03XXXXXXXXX')
    .optional()
    .or(z.literal('')),
})

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Must contain at least one number'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

const addressSchema = z.object({
  label: z.string().min(1).max(50).default('Home'),
  street: z.string().min(5).max(200),
  city: z.string().min(2).max(100),
  province: z.enum(['Punjab', 'Sindh', 'KPK', 'Balochistan', 'ICT', 'AJK', 'GB']),
  postalCode: z.string().max(10).optional(),
  phone: z
    .string()
    .regex(/^03[0-9]{9}$/, 'Phone must be in format 03XXXXXXXXX')
    .optional()
    .or(z.literal('')),
})

type ProfileFormData = z.infer<typeof profileSchema>
type PasswordFormData = z.infer<typeof passwordSchema>
type AddressFormData = z.infer<typeof addressSchema>

interface SavedAddress {
  id: string
  label: string
  street: string
  city: string
  province: string
  postalCode: string | null
  phone: string | null
  country: string
  isDefault: boolean
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function AccountPage() {
  const { data: session, status, update } = useSession()
  const router = useRouter()

  const [activeTab, setActiveTab] = useState<'profile' | 'addresses' | 'password'>(
    'profile'
  )
  const [addresses, setAddresses] = useState<SavedAddress[]>([])
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [addressLoading, setAddressLoading] = useState(true)

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login?callbackUrl=/account')
    }
  }, [status, router])

  // Load addresses
  useEffect(() => {
    if (!session?.user?.id) return
    fetch('/api/account/addresses')
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setAddresses(d.data ?? [])
      })
      .catch(() => {})
      .finally(() => setAddressLoading(false))
  }, [session])

  if (status === 'loading') {
    return (
      <main className="bg-surface-page min-h-screen pb-16 md:pb-0 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-brand" />
      </main>
    )
  }

  if (!session?.user) return null

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'addresses', label: 'Addresses', icon: MapPin },
    { id: 'password', label: 'Password', icon: Lock },
  ] as const

  return (
    <main className="bg-surface-page min-h-screen pb-16 md:pb-0">
      <div className="max-w-screen-xl mx-auto px-3 md:px-6 lg:px-8 py-4">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-brand rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {session.user.name?.[0]?.toUpperCase() ?? '?'}
          </div>
          <div>
            <h1 className="text-base font-bold text-gray-900">
              {session.user.name}
            </h1>
            <p className="text-xs text-gray-400">{session.user.email}</p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          {/* Sidebar tabs */}
          <div className="w-full md:w-48 flex-shrink-0">
            <div className="bg-white border border-surface-border rounded overflow-hidden">
              {tabs.map((tab) => {
                const Icon = tab.icon
                const isActive = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-semibold transition-colors border-b border-surface-border last:border-b-0 ${
                      isActive
                        ? 'bg-brand-muted text-brand border-r-2 border-brand'
                        : 'text-gray-600 hover:bg-surface-hover'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Content area */}
          <div className="flex-1 min-w-0">
            {activeTab === 'profile' && (
              <ProfileTab
                session={session}
                onUpdate={update}
              />
            )}
            {activeTab === 'addresses' && (
              <AddressesTab
                addresses={addresses}
                isLoading={addressLoading}
                showForm={showAddressForm}
                onShowForm={() => setShowAddressForm(true)}
                onHideForm={() => setShowAddressForm(false)}
                onAddressesChange={setAddresses}
              />
            )}
            {activeTab === 'password' && <PasswordTab />}
          </div>
        </div>
      </div>
    </main>
  )
}

// ── Profile Tab ───────────────────────────────────────────────────────────────

function ProfileTab({
  session,
  onUpdate,
}: {
  session: { user: { id?: string; name?: string | null; email?: string | null; phone?: string } }
  onUpdate: () => void
}) {
  const [isSaving, setIsSaving] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: session.user.name ?? '',
      phone: (session.user as { phone?: string }).phone ?? '',
    },
  })

  async function onSubmit(data: ProfileFormData) {
    setIsSaving(true)
    try {
      const res = await fetch('/api/account/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (res.ok && json.success) {
        toast.success('Profile updated')
        onUpdate()
      } else {
        toast.error(json.error ?? 'Failed to update profile')
      }
    } catch {
      toast.error('Something went wrong')
    } finally {
      setIsSaving(false)
    }
  }

  const inputCls = (err?: { message?: string }) =>
    `w-full border rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand placeholder:text-gray-400 ${
      err ? 'border-red-400 bg-red-50' : 'border-surface-border bg-white'
    }`

  return (
    <div className="bg-white border border-surface-border rounded p-4">
      <h2 className="text-sm font-bold text-gray-900 border-b border-surface-border pb-2 mb-4">
        Profile Information
      </h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-md">
        {/* Name */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Full Name
          </label>
          <input
            {...register('name')}
            placeholder="Your full name"
            className={inputCls(errors.name)}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>
          )}
        </div>

        {/* Email (read-only) */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Email Address
          </label>
          <input
            value={session.user.email ?? ''}
            disabled
            className="w-full border border-surface-border rounded-sm px-3 py-2 text-sm bg-surface-hover text-gray-500 cursor-not-allowed"
          />
          <p className="mt-1 text-[10px] text-gray-400">
            Email cannot be changed
          </p>
        </div>

        {/* Phone */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Mobile Number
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
            <p className="mt-1 text-[10px] text-gray-400">
              Used for COD order confirmations
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSaving || !isDirty}
          className="flex items-center gap-2 bg-brand hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm px-4 py-2 rounded-sm transition-colors"
        >
          {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  )
}

// ── Password Tab ──────────────────────────────────────────────────────────────

function PasswordTab() {
  const [isSaving, setIsSaving] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  })

  async function onSubmit(data: PasswordFormData) {
    setIsSaving(true)
    try {
      const res = await fetch('/api/account/password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: data.currentPassword,
          newPassword: data.newPassword,
        }),
      })
      const json = await res.json()
      if (res.ok && json.success) {
        toast.success('Password changed successfully')
        reset()
      } else {
        toast.error(json.error ?? 'Failed to change password')
      }
    } catch {
      toast.error('Something went wrong')
    } finally {
      setIsSaving(false)
    }
  }

  const inputCls = (err?: { message?: string }) =>
    `w-full border rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand placeholder:text-gray-400 ${
      err ? 'border-red-400 bg-red-50' : 'border-surface-border bg-white'
    }`

  return (
    <div className="bg-white border border-surface-border rounded p-4">
      <h2 className="text-sm font-bold text-gray-900 border-b border-surface-border pb-2 mb-4">
        Change Password
      </h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-md">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Current Password
          </label>
          <input
            {...register('currentPassword')}
            type="password"
            placeholder="Enter current password"
            className={inputCls(errors.currentPassword)}
          />
          {errors.currentPassword && (
            <p className="mt-1 text-xs text-red-500">
              {errors.currentPassword.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            New Password
          </label>
          <input
            {...register('newPassword')}
            type="password"
            placeholder="Min 8 chars, 1 uppercase, 1 number"
            className={inputCls(errors.newPassword)}
          />
          {errors.newPassword && (
            <p className="mt-1 text-xs text-red-500">
              {errors.newPassword.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Confirm New Password
          </label>
          <input
            {...register('confirmPassword')}
            type="password"
            placeholder="Repeat new password"
            className={inputCls(errors.confirmPassword)}
          />
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-red-500">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="flex items-center gap-2 bg-brand hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm px-4 py-2 rounded-sm transition-colors"
        >
          {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {isSaving ? 'Changing...' : 'Change Password'}
        </button>
      </form>
    </div>
  )
}

// ── Addresses Tab ─────────────────────────────────────────────────────────────

function AddressesTab({
  addresses,
  isLoading,
  showForm,
  onShowForm,
  onHideForm,
  onAddressesChange,
}: {
  addresses: SavedAddress[]
  isLoading: boolean
  showForm: boolean
  onShowForm: () => void
  onHideForm: () => void
  onAddressesChange: (addresses: SavedAddress[]) => void
}) {
  const [isSaving, setIsSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [settingDefaultId, setSettingDefaultId] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: { label: 'Home' },
  })

  async function handleAddAddress(data: AddressFormData) {
    setIsSaving(true)
    try {
      const res = await fetch('/api/account/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (res.ok && json.success) {
        toast.success('Address added')
        onAddressesChange([...addresses, json.data])
        reset()
        onHideForm()
      } else {
        toast.error(json.error ?? 'Failed to add address')
      }
    } catch {
      toast.error('Something went wrong')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id)
    try {
      const res = await fetch(`/api/account/addresses/${id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        toast.success('Address deleted')
        onAddressesChange(addresses.filter((a) => a.id !== id))
      } else {
        toast.error('Failed to delete address')
      }
    } catch {
      toast.error('Something went wrong')
    } finally {
      setDeletingId(null)
    }
  }

  async function handleSetDefault(id: string) {
    setSettingDefaultId(id)
    try {
      const res = await fetch(`/api/account/addresses/${id}/default`, {
        method: 'PATCH',
      })
      if (res.ok) {
        toast.success('Default address updated')
        onAddressesChange(
          addresses.map((a) => ({ ...a, isDefault: a.id === id }))
        )
      } else {
        toast.error('Failed to update default')
      }
    } catch {
      toast.error('Something went wrong')
    } finally {
      setSettingDefaultId(null)
    }
  }

  const inputCls = (err?: { message?: string }) =>
    `w-full border rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand placeholder:text-gray-400 ${
      err ? 'border-red-400 bg-red-50' : 'border-surface-border bg-white'
    }`

  return (
    <div className="bg-white border border-surface-border rounded p-4">
      <div className="flex items-center justify-between border-b border-surface-border pb-2 mb-4">
        <h2 className="text-sm font-bold text-gray-900">Saved Addresses</h2>
        {!showForm && (
          <button
            onClick={onShowForm}
            className="flex items-center gap-1.5 text-xs font-semibold text-brand hover:text-brand-dark transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New
          </button>
        )}
      </div>

      {/* Address list */}
      {isLoading ? (
        <div className="space-y-2">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-16 bg-gray-100 rounded animate-pulse"
            />
          ))}
        </div>
      ) : addresses.length === 0 && !showForm ? (
        <div className="text-center py-8">
          <MapPin className="w-8 h-8 text-gray-200 mx-auto mb-2" />
          <p className="text-xs text-gray-500 mb-3">No saved addresses</p>
          <button
            onClick={onShowForm}
            className="text-xs font-semibold text-brand hover:text-brand-dark"
          >
            + Add your first address
          </button>
        </div>
      ) : (
        <div className="space-y-2 mb-4">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className={`border rounded p-3 ${
                addr.isDefault
                  ? 'border-brand bg-brand-muted'
                  : 'border-surface-border'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-gray-900">
                      {addr.label}
                    </span>
                    {addr.isDefault && (
                      <span className="text-[9px] font-bold bg-brand text-white px-1.5 py-0.5 rounded-sm">
                        DEFAULT
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-600">
                    {addr.street}, {addr.city}, {addr.province}
                    {addr.postalCode ? ` - ${addr.postalCode}` : ''}
                  </p>
                  {addr.phone && (
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      {addr.phone}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {!addr.isDefault && (
                    <button
                      onClick={() => handleSetDefault(addr.id)}
                      disabled={settingDefaultId === addr.id}
                      className="text-[10px] text-brand hover:text-brand-dark font-semibold transition-colors disabled:opacity-50"
                      title="Set as default"
                    >
                      {settingDefaultId === addr.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Star className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(addr.id)}
                    disabled={deletingId === addr.id}
                    className="text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50"
                    title="Delete address"
                  >
                    {deletingId === addr.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add address form */}
      {showForm && (
        <div className="border border-surface-border rounded p-3 mt-2">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-gray-900">
              New Address
            </p>
            <button
              onClick={() => { onHideForm(); reset() }}
              className="text-[10px] text-gray-400 hover:text-gray-600"
            >
              Cancel
            </button>
          </div>

          <form
            onSubmit={handleSubmit(handleAddAddress)}
            className="space-y-3"
          >
            {/* Label */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Label
              </label>
              <div className="flex gap-2">
                {['Home', 'Office', 'Other'].map((l) => (
                  <label
                    key={l}
                    className="flex items-center gap-1 cursor-pointer"
                  >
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

            {/* Street */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Street Address *
              </label>
              <input
                {...register('street')}
                placeholder="House #, Street #, Area"
                className={inputCls(errors.street)}
              />
              {errors.street && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.street.message}
                </p>
              )}
            </div>

            {/* City + Province */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  City *
                </label>
                <input
                  {...register('city')}
                  placeholder="Lahore"
                  className={inputCls(errors.city)}
                />
                {errors.city && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.city.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Province *
                </label>
                <select
                  {...register('province')}
                  className={`w-full border rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-brand bg-white ${
                    errors.province
                      ? 'border-red-400'
                      : 'border-surface-border'
                  }`}
                >
                  <option value="">Select</option>
                  {PAKISTAN_PROVINCES.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
                {errors.province && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.province.message}
                  </p>
                )}
              </div>
            </div>

            {/* Postal code + Phone */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Postal Code
                </label>
                <input
                  {...register('postalCode')}
                  placeholder="54000"
                  className={inputCls()}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Phone
                </label>
                <input
                  {...register('phone')}
                  type="tel"
                  placeholder="03XXXXXXXXX"
                  className={inputCls(errors.phone)}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.phone.message}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 bg-brand hover:bg-brand-dark disabled:opacity-50 text-white font-semibold text-sm px-4 py-2 rounded-sm transition-colors"
            >
              {isSaving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
              {isSaving ? 'Saving...' : 'Save Address'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}