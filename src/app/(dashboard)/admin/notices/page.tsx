// src/app/(dashboard)/admin/notices/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import {
  Bell, Plus, Trash2, Edit, X, Save, ToggleLeft, ToggleRight,
} from 'lucide-react'
import { DismissibleNotice, NOTICE_STYLES } from '@/components/shared/DismissibleNotice'

// ─── Types ────────────────────────────────────────────────────────────────────
interface Notice {
  id:            string
  type:          string
  title:         string
  message:       string
  isDismissible: boolean
  isActive:      boolean
  sortOrder:     number
  showFrom:      string | null
  expiresAt:     string | null
  createdAt:     string
}

type NoticeType = 'INFO' | 'WARNING' | 'SUCCESS' | 'URGENT'

interface FormState {
  type:          NoticeType
  title:         string
  message:       string
  isDismissible: boolean
  isActive:      boolean
  sortOrder:     number
  showFrom:      string
  expiresAt:     string
}

const EMPTY_FORM: FormState = {
  type:          'INFO',
  title:         '',
  message:       '',
  isDismissible: true,
  isActive:      true,
  sortOrder:     0,
  showFrom:      '',
  expiresAt:     '',
}

const TYPE_BUTTONS: { value: NoticeType; label: string; color: string }[] = [
  { value: 'INFO',    label: 'Info',    color: 'bg-blue-100 text-blue-800 border-blue-200'   },
  { value: 'WARNING', label: 'Warning', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  { value: 'SUCCESS', label: 'Success', color: 'bg-green-100 text-green-800 border-green-200' },
  { value: 'URGENT',  label: 'Urgent',  color: 'bg-red-100 text-red-800 border-red-200'      },
]

function isExpired(expiresAt: string | null): boolean {
  if (!expiresAt) return false
  return new Date(expiresAt) < new Date()
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative w-9 h-5 rounded-full transition-colors flex-shrink-0 ${checked ? 'bg-brand' : 'bg-gray-200'}`}
    >
      <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${checked ? 'translate-x-4' : ''}`} />
    </button>
  )
}

const TYPE_DOT: Record<string, string> = {
  INFO:    'bg-blue-500',
  WARNING: 'bg-amber-500',
  SUCCESS: 'bg-green-500',
  URGENT:  'bg-red-500',
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function AdminNoticesPage() {
  const [notices, setNotices] = useState<Notice[]>([])
  const [loading, setLoading] = useState(true)
  const [saving,  setSaving]  = useState(false)

  // Form state
  const [editingId, setEditingId]   = useState<string | null>(null)
  const [showForm,  setShowForm]    = useState(false)
  const [form, setForm]             = useState<FormState>(EMPTY_FORM)
  const [errors, setErrors]         = useState<Record<string, string>>({})

  useEffect(() => {
    loadNotices()
  }, [])

  async function loadNotices() {
    setLoading(true)
    try {
      const res  = await fetch('/api/admin/notices')
      const json = await res.json()
      if (json.success) setNotices(json.data)
    } catch {
      toast.error('Failed to load notices')
    } finally {
      setLoading(false)
    }
  }

  function validate(): boolean {
    const errs: Record<string, string> = {}
    if (!form.title.trim() || form.title.length < 3)     errs.title   = 'Title must be at least 3 characters'
    if (!form.message.trim() || form.message.length < 10) errs.message = 'Message must be at least 10 characters'
    if (form.expiresAt && new Date(form.expiresAt) <= new Date()) errs.expiresAt = 'Expiry must be in the future'
    if (form.showFrom && form.expiresAt && new Date(form.showFrom) >= new Date(form.expiresAt)) {
      errs.showFrom = 'Show From must be before Expires On'
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSave() {
    if (!validate()) return
    setSaving(true)

    const payload = {
      type:          form.type,
      title:         form.title.trim(),
      message:       form.message.trim(),
      isDismissible: form.isDismissible,
      isActive:      form.isActive,
      sortOrder:     form.sortOrder,
      showFrom:      form.showFrom  ? new Date(form.showFrom).toISOString()  : null,
      expiresAt:     form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
    }

    try {
      const url    = editingId ? `/api/admin/notices/${editingId}` : '/api/admin/notices'
      const method = editingId ? 'PATCH' : 'POST'

      const res  = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload),
      })
      const json = await res.json()

      if (json.success) {
        toast.success(editingId ? 'Notice updated' : 'Notice created')
        resetForm()
        await loadNotices()
      } else {
        toast.error(json.error ?? 'Failed to save')
      }
    } catch {
      toast.error('Network error')
    } finally {
      setSaving(false)
    }
  }

  async function toggleActive(notice: Notice) {
    try {
      const res  = await fetch(`/api/admin/notices/${notice.id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ isActive: !notice.isActive }),
      })
      const json = await res.json()
      if (json.success) {
        setNotices((prev) =>
          prev.map((n) => n.id === notice.id ? { ...n, isActive: !n.isActive } : n)
        )
        toast.success(notice.isActive ? 'Notice deactivated' : 'Notice activated')
      } else {
        toast.error(json.error ?? 'Failed')
      }
    } catch {
      toast.error('Network error')
    }
  }

  async function deleteNotice(id: string) {
    if (!window.confirm('Delete this notice permanently?')) return
    try {
      const res  = await fetch(`/api/admin/notices/${id}`, { method: 'DELETE' })
      const json = await res.json()
      if (json.success) {
        setNotices((prev) => prev.filter((n) => n.id !== id))
        toast.success('Notice deleted')
        if (editingId === id) resetForm()
      } else {
        toast.error(json.error ?? 'Failed')
      }
    } catch {
      toast.error('Network error')
    }
  }

  function startEdit(notice: Notice) {
    setEditingId(notice.id)
    setForm({
      type:          notice.type as NoticeType,
      title:         notice.title,
      message:       notice.message,
      isDismissible: notice.isDismissible,
      isActive:      notice.isActive,
      sortOrder:     notice.sortOrder,
      showFrom:      notice.showFrom  ? notice.showFrom.split('T')[0]  : '',
      expiresAt:     notice.expiresAt ? notice.expiresAt.split('T')[0] : '',
    })
    setErrors({})
    setShowForm(true)
  }

  function resetForm() {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setErrors({})
    setShowForm(false)
  }

  const activeCount = notices.filter((n) => n.isActive && !isExpired(n.expiresAt)).length

  return (
    <div className="p-4 md:p-6 pt-16 lg:pt-6 space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-brand" />
          <div>
            <h1 className="text-lg font-bold text-gray-900">
              Checkout Notices
              {activeCount > 0 && (
                <span className="ml-2 text-[10px] bg-brand text-white px-1.5 py-0.5 rounded-full">
                  {activeCount} active
                </span>
              )}
            </h1>
            <p className="text-xs text-gray-400">Messages shown to customers at checkout</p>
          </div>
        </div>
        {!showForm && (
          <button
            onClick={() => { setShowForm(true); setEditingId(null); setForm(EMPTY_FORM) }}
            className="flex items-center gap-1.5 bg-brand text-white text-xs font-semibold px-3 py-2 rounded-sm hover:bg-brand-dark transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            New Notice
          </button>
        )}
      </div>

      {/* Notices list */}
      <div className="bg-white border border-surface-border rounded overflow-hidden">
        {loading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-10 bg-gray-100 rounded animate-pulse" />
            ))}
          </div>
        ) : notices.length === 0 ? (
          <div className="py-12 text-center text-xs text-gray-400">
            <Bell className="w-6 h-6 mx-auto mb-2 text-gray-200" />
            No notices yet. Create one above.
          </div>
        ) : (
          <div className="divide-y divide-surface-border">
            {notices.map((notice) => {
              const expired = isExpired(notice.expiresAt)
              return (
                <div
                  key={notice.id}
                  className={`flex items-center gap-3 px-4 py-3 hover:bg-surface-hover ${
                    !notice.isActive || expired ? 'opacity-60' : ''
                  }`}
                >
                  {/* Type dot */}
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${TYPE_DOT[notice.type] ?? 'bg-gray-400'}`} />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-gray-900 truncate max-w-[200px]">
                        {notice.title}
                      </span>
                      {notice.isActive && !expired ? (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 border rounded-sm bg-green-50 text-green-800 border-green-200">
                          Active
                        </span>
                      ) : expired ? (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 border rounded-sm bg-red-50 text-red-800 border-red-200">
                          Expired
                        </span>
                      ) : (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 border rounded-sm bg-gray-50 text-gray-600 border-gray-200">
                          Inactive
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      {notice.expiresAt
                        ? `Expires ${new Date(notice.expiresAt).toLocaleDateString('en-PK', { month: 'short', day: 'numeric', year: 'numeric' })}`
                        : 'No expiry'}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => toggleActive(notice)}
                      className="text-gray-400 hover:text-brand transition-colors"
                      title={notice.isActive ? 'Deactivate' : 'Activate'}
                    >
                      {notice.isActive
                        ? <ToggleRight className="w-5 h-5 text-green-600" />
                        : <ToggleLeft  className="w-5 h-5 text-gray-400" />}
                    </button>
                    <button
                      onClick={() => startEdit(notice)}
                      className="text-gray-400 hover:text-brand transition-colors"
                      title="Edit"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteNotice(notice.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Create / Edit form */}
      {showForm && (
        <div className="bg-white border border-surface-border rounded p-4 space-y-4">
          <div className="flex items-center justify-between border-b pb-2">
            <h2 className="text-sm font-bold text-gray-900">
              {editingId ? 'Edit Notice' : 'New Notice'}
            </h2>
            <button onClick={resetForm} className="text-gray-400 hover:text-gray-700">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Type buttons */}
          <div>
            <label className="text-xs font-semibold text-gray-700 mb-2 block">Type</label>
            <div className="flex gap-2 flex-wrap">
              {TYPE_BUTTONS.map((btn) => (
                <button
                  key={btn.value}
                  type="button"
                  onClick={() => setForm({ ...form, type: btn.value })}
                  className={`text-xs font-bold px-3 py-1.5 rounded-sm border transition-colors ${
                    form.type === btn.value
                      ? btn.color + ' ring-1 ring-offset-1 ring-current'
                      : 'border-surface-border text-gray-600 hover:border-gray-400'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="text-xs font-semibold text-gray-700 mb-1 block">Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Holiday Delivery Delays"
              maxLength={80}
              className={`border rounded-sm px-3 py-2 text-sm w-full focus:outline-none focus:border-brand ${
                errors.title ? 'border-red-400' : 'border-surface-border'
              }`}
            />
            {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
          </div>

          {/* Message */}
          <div>
            <label className="text-xs font-semibold text-gray-700 mb-1 block">Message *</label>
            <textarea
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Plain text message shown to customers..."
              rows={3}
              maxLength={500}
              className={`border rounded-sm px-3 py-2 text-sm w-full focus:outline-none focus:border-brand resize-none ${
                errors.message ? 'border-red-400' : 'border-surface-border'
              }`}
            />
            <div className="flex justify-between mt-1">
              {errors.message
                ? <p className="text-xs text-red-500">{errors.message}</p>
                : <span />}
              <span className="text-[10px] text-gray-400">{form.message.length}/500</span>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">
                Show From <span className="text-gray-400 font-normal">— optional</span>
              </label>
              <input
                type="date"
                value={form.showFrom}
                onChange={(e) => setForm({ ...form, showFrom: e.target.value })}
                className={`border rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-brand ${
                  errors.showFrom ? 'border-red-400' : 'border-surface-border'
                }`}
              />
              {errors.showFrom && <p className="text-xs text-red-500 mt-1">{errors.showFrom}</p>}
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">
                Expires On <span className="text-gray-400 font-normal">— optional</span>
              </label>
              <input
                type="date"
                value={form.expiresAt}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                className={`border rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-brand ${
                  errors.expiresAt ? 'border-red-400' : 'border-surface-border'
                }`}
              />
              {errors.expiresAt && <p className="text-xs text-red-500 mt-1">{errors.expiresAt}</p>}
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-3 pt-1 border-t border-surface-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-900">Dismissible</p>
                <p className="text-[10px] text-gray-400">Customer can close this notice</p>
              </div>
              <Toggle checked={form.isDismissible} onChange={(v) => setForm({ ...form, isDismissible: v })} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-900">Active</p>
                <p className="text-[10px] text-gray-400">Show this notice to customers</p>
              </div>
              <Toggle checked={form.isActive} onChange={(v) => setForm({ ...form, isActive: v })} />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-1.5 bg-brand text-white text-xs font-semibold px-4 py-2 rounded-sm hover:bg-brand-dark transition-colors disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : editingId ? 'Update Notice' : 'Create Notice'}
            </button>
            <button
              onClick={resetForm}
              className="border border-surface-border text-gray-600 text-xs font-semibold px-4 py-2 rounded-sm hover:border-brand hover:text-brand transition-colors"
            >
              Cancel
            </button>
          </div>

          {/* Live preview */}
          {(form.title.length >= 3 && form.message.length >= 10) && (
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-2">Live Preview</p>
              <DismissibleNotice
                id="preview"
                type={form.type}
                title={form.title}
                message={form.message}
                isDismissible={form.isDismissible}
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}