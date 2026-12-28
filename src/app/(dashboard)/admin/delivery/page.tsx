// src/app/(dashboard)/admin/delivery/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { Save, Truck } from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────
interface DeliveryZone {
  id:         string
  province:   string
  zone:       string
  fee:        number
  daysMin:    number
  daysMax:    number
  codEnabled: boolean
  isActive:   boolean
}

interface DeliverySettings {
  id:             string
  freeThreshold:  number
  freeEnabled:    boolean
  defaultDaysMin: number
  defaultDaysMax: number
  deliveryLabel:  string
}

interface CodSettings {
  id:                   string
  enabled:              boolean
  extraFee:             number
  maxOrderAmount:       number | null
  confirmationRequired: boolean
  customerNote:         string
}

const ZONE_LABELS: Record<string, string> = {
  Near: 'Near',
  Mid:  'Mid',
  Far:  'Far',
}

// ─── Tab button ───────────────────────────────────────────────────────────────
function Tab({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
        active
          ? 'border-brand text-brand'
          : 'border-transparent text-gray-500 hover:text-brand hover:border-brand/40'
      }`}
    >
      {children}
    </button>
  )
}

// ─── Toggle ───────────────────────────────────────────────────────────────────
function Toggle({
  checked,
  onChange,
}: {
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative w-9 h-5 rounded-full transition-colors flex-shrink-0 ${
        checked ? 'bg-brand' : 'bg-gray-200'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${
          checked ? 'translate-x-4' : ''
        }`}
      />
    </button>
  )
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function AdminDeliveryPage() {
  const [activeTab, setActiveTab] = useState<'general' | 'zones' | 'cod'>('general')

  // General settings
  const [settings, setSettings]       = useState<DeliverySettings | null>(null)
  const [savingSettings, setSavingSettings] = useState(false)

  // Zones
  const [zones, setZones]     = useState<DeliveryZone[]>([])
  const [savingZones, setSavingZones] = useState(false)

  // COD settings
  const [cod, setCod]         = useState<CodSettings | null>(null)
  const [savingCod, setSavingCod] = useState(false)

  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const [sRes, zRes, cRes] = await Promise.all([
          fetch('/api/admin/delivery/settings'),
          fetch('/api/admin/delivery/zones'),
          fetch('/api/admin/delivery/cod'),
        ])
        const [s, z, c] = await Promise.all([sRes.json(), zRes.json(), cRes.json()])
        if (s.success && s.data) setSettings({
          ...s.data,
          freeThreshold: Number(s.data.freeThreshold),
        })
        if (z.success) setZones(z.data.map((zone: DeliveryZone) => ({
          ...zone,
          fee: Number(zone.fee),
        })))
        if (c.success && c.data) setCod({
          ...c.data,
          extraFee:       Number(c.data.extraFee),
          maxOrderAmount: c.data.maxOrderAmount ? Number(c.data.maxOrderAmount) : null,
        })
      } catch (e) {
        console.error(e)
        toast.error('Failed to load delivery settings')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // ── Save general settings ──────────────────────────────────────────────────
  async function saveSettings() {
    if (!settings) return
    setSavingSettings(true)
    try {
      const res  = await fetch('/api/admin/delivery/settings', {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(settings),
      })
      const json = await res.json()
      if (json.success) toast.success('Delivery settings saved')
      else toast.error(json.error ?? 'Failed to save')
    } catch {
      toast.error('Network error')
    } finally {
      setSavingSettings(false)
    }
  }

  // ── Save zones ─────────────────────────────────────────────────────────────
  async function saveZones() {
    setSavingZones(true)
    try {
      const res  = await fetch('/api/admin/delivery/zones', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ zones }),
      })
      const json = await res.json()
      if (json.success) toast.success('Province rates saved')
      else toast.error(json.error ?? 'Failed to save')
    } catch {
      toast.error('Network error')
    } finally {
      setSavingZones(false)
    }
  }

  // ── Save COD ───────────────────────────────────────────────────────────────
  async function saveCod() {
    if (!cod) return
    setSavingCod(true)
    try {
      const res  = await fetch('/api/admin/delivery/cod', {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(cod),
      })
      const json = await res.json()
      if (json.success) toast.success('COD settings saved')
      else toast.error(json.error ?? 'Failed to save')
    } catch {
      toast.error('Network error')
    } finally {
      setSavingCod(false)
    }
  }

  function updateZone(index: number, field: keyof DeliveryZone, value: unknown) {
    setZones((prev) => prev.map((z, i) => i === index ? { ...z, [field]: value } : z))
  }

  if (loading) {
    return (
      <div className="p-4 md:p-6 pt-16 lg:pt-6 space-y-4">
        <div className="h-6 w-40 bg-gray-200 rounded animate-pulse" />
        <div className="bg-white border border-surface-border rounded p-4">
          <div className="h-48 bg-gray-100 rounded animate-pulse" />
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 pt-16 lg:pt-6 space-y-4 max-w-4xl">

      {/* Header */}
      <div className="flex items-center gap-2">
        <Truck className="w-5 h-5 text-brand" />
        <div>
          <h1 className="text-lg font-bold text-gray-900">Delivery Settings</h1>
          <p className="text-xs text-gray-400">Manage delivery fees, COD, and province rates</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center border-b border-surface-border gap-0 overflow-x-auto">
        <Tab active={activeTab === 'general'} onClick={() => setActiveTab('general')}>General</Tab>
        <Tab active={activeTab === 'zones'}   onClick={() => setActiveTab('zones')}>Province Rates</Tab>
        <Tab active={activeTab === 'cod'}     onClick={() => setActiveTab('cod')}>COD Settings</Tab>
      </div>

      {/* ── Tab 1: General ── */}
      {activeTab === 'general' && settings && (
        <div className="bg-white border border-surface-border rounded p-4 space-y-4">
          <h2 className="text-sm font-bold text-gray-900 border-b pb-2">General Delivery Settings</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">
                Free Delivery Threshold (Rs.)
              </label>
              <input
                type="number"
                min="0"
                value={settings.freeThreshold}
                onChange={(e) => setSettings({ ...settings, freeThreshold: Number(e.target.value) })}
                className="border border-surface-border rounded-sm px-3 py-2 text-sm w-full focus:outline-none focus:border-brand"
              />
              <p className="text-xs text-gray-400 mt-1">Orders above this amount get free delivery</p>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Delivery Label</label>
              <input
                type="text"
                value={settings.deliveryLabel}
                onChange={(e) => setSettings({ ...settings, deliveryLabel: e.target.value })}
                className="border border-surface-border rounded-sm px-3 py-2 text-sm w-full focus:outline-none focus:border-brand"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Default Days Min</label>
              <input
                type="number"
                min="1"
                value={settings.defaultDaysMin}
                onChange={(e) => setSettings({ ...settings, defaultDaysMin: Number(e.target.value) })}
                className="border border-surface-border rounded-sm px-3 py-2 text-sm w-full focus:outline-none focus:border-brand"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Default Days Max</label>
              <input
                type="number"
                min="1"
                value={settings.defaultDaysMax}
                onChange={(e) => setSettings({ ...settings, defaultDaysMax: Number(e.target.value) })}
                className="border border-surface-border rounded-sm px-3 py-2 text-sm w-full focus:outline-none focus:border-brand"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-surface-border">
            <div>
              <p className="text-sm font-semibold text-gray-900">Free Delivery Enabled</p>
              <p className="text-xs text-gray-400">Allow free delivery above threshold</p>
            </div>
            <Toggle
              checked={settings.freeEnabled}
              onChange={(v) => setSettings({ ...settings, freeEnabled: v })}
            />
          </div>

          <div className="pt-2">
            <button
              onClick={saveSettings}
              disabled={savingSettings}
              className="flex items-center gap-1.5 bg-brand text-white text-xs font-semibold px-4 py-2 rounded-sm hover:bg-brand-dark transition-colors disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              {savingSettings ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </div>
      )}

      {/* ── Tab 2: Province Rates ── */}
      {activeTab === 'zones' && (
        <div className="bg-white border border-surface-border rounded overflow-hidden">
          <div className="px-4 py-3 border-b border-surface-border flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-gray-900">Province Delivery Rates</h2>
              <p className="text-xs text-gray-400">Set fee and delivery days per province</p>
            </div>
            <button
              onClick={saveZones}
              disabled={savingZones}
              className="flex items-center gap-1.5 bg-brand text-white text-xs font-semibold px-3 py-2 rounded-sm hover:bg-brand-dark transition-colors disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              {savingZones ? 'Saving...' : 'Save All'}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-page border-b border-surface-border">
                  {['Province', 'Zone', 'Fee (Rs.)', 'Days', 'COD', 'Active'].map((h) => (
                    <th key={h} className="text-left text-xs font-bold text-gray-500 uppercase tracking-wide px-3 py-2.5 whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {zones.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-xs text-gray-400">
                      No zones found. Run the seed to populate provinces.
                    </td>
                  </tr>
                ) : (
                  zones.map((zone, idx) => (
                    <tr key={zone.id ?? zone.province} className="border-b border-surface-border hover:bg-surface-hover">
                      <td className="px-3 py-2.5">
                        <span className="text-xs font-semibold text-gray-900">{zone.province}</span>
                      </td>
                      <td className="px-3 py-2.5">
                        <select
                          value={zone.zone}
                          onChange={(e) => updateZone(idx, 'zone', e.target.value)}
                          className="border border-surface-border rounded-sm px-2 py-1 text-xs focus:outline-none focus:border-brand"
                        >
                          {Object.keys(ZONE_LABELS).map((z) => (
                            <option key={z} value={z}>{z}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-2.5">
                        <input
                          type="number"
                          min="0"
                          value={zone.fee}
                          onChange={(e) => updateZone(idx, 'fee', Number(e.target.value))}
                          className="border border-surface-border rounded-sm px-2 py-1 text-xs w-20 focus:outline-none focus:border-brand"
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min="1"
                            value={zone.daysMin}
                            onChange={(e) => updateZone(idx, 'daysMin', Number(e.target.value))}
                            className="border border-surface-border rounded-sm px-2 py-1 text-xs w-12 focus:outline-none focus:border-brand"
                          />
                          <span className="text-gray-400 text-xs">–</span>
                          <input
                            type="number"
                            min="1"
                            value={zone.daysMax}
                            onChange={(e) => updateZone(idx, 'daysMax', Number(e.target.value))}
                            className="border border-surface-border rounded-sm px-2 py-1 text-xs w-12 focus:outline-none focus:border-brand"
                          />
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <Toggle
                          checked={zone.codEnabled}
                          onChange={(v) => updateZone(idx, 'codEnabled', v)}
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <Toggle
                          checked={zone.isActive}
                          onChange={(v) => updateZone(idx, 'isActive', v)}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Tab 3: COD Settings ── */}
      {activeTab === 'cod' && cod && (
        <div className="bg-white border border-surface-border rounded p-4 space-y-4">
          <h2 className="text-sm font-bold text-gray-900 border-b pb-2">Cash on Delivery Settings</h2>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-900">COD Enabled</p>
              <p className="text-xs text-gray-400">Allow customers to pay on delivery</p>
            </div>
            <Toggle checked={cod.enabled} onChange={(v) => setCod({ ...cod, enabled: v })} />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-900">Confirmation Call Required</p>
              <p className="text-xs text-gray-400">Admin must call customer before dispatch</p>
            </div>
            <Toggle
              checked={cod.confirmationRequired}
              onChange={(v) => setCod({ ...cod, confirmationRequired: v })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">COD Extra Fee (Rs.)</label>
              <input
                type="number"
                min="0"
                value={cod.extraFee}
                onChange={(e) => setCod({ ...cod, extraFee: Number(e.target.value) })}
                className="border border-surface-border rounded-sm px-3 py-2 text-sm w-full focus:outline-none focus:border-brand"
              />
              <p className="text-xs text-gray-400 mt-1">Set 0 for free COD</p>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">
                Max COD Order Amount (Rs.) <span className="text-gray-400 font-normal">— optional</span>
              </label>
              <input
                type="number"
                min="0"
                value={cod.maxOrderAmount ?? ''}
                placeholder="No limit"
                onChange={(e) =>
                  setCod({ ...cod, maxOrderAmount: e.target.value ? Number(e.target.value) : null })
                }
                className="border border-surface-border rounded-sm px-3 py-2 text-sm w-full focus:outline-none focus:border-brand"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700 mb-1 block">Customer Notice</label>
            <textarea
              value={cod.customerNote}
              onChange={(e) => setCod({ ...cod, customerNote: e.target.value })}
              rows={3}
              className="border border-surface-border rounded-sm px-3 py-2 text-sm w-full focus:outline-none focus:border-brand resize-none"
              placeholder="Message shown to customers when they select COD..."
            />
            <p className="text-xs text-gray-400 mt-1">Shown at checkout when COD is selected</p>
          </div>

          <div className="pt-2">
            <button
              onClick={saveCod}
              disabled={savingCod}
              className="flex items-center gap-1.5 bg-brand text-white text-xs font-semibold px-4 py-2 rounded-sm hover:bg-brand-dark transition-colors disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              {savingCod ? 'Saving...' : 'Save COD Settings'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}