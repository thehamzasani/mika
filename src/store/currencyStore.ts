// src/store/currencyStore.ts
'use client'

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { formatPrice } from '@/lib/utils'
import { CURRENCIES } from '@/lib/constants'
import type { Currency } from '@/types'

const PKR_DEFAULT: Currency = {
  code: 'PKR',
  symbol: 'Rs.',
  flag: '🇵🇰',
  name: 'Pakistani Rupee',
  rate: 1,
}

const DEFAULT_RATES: Record<string, Currency> = {}
for (const c of CURRENCIES) {
  DEFAULT_RATES[c.code] = c
}

interface CurrencyStore {
  selected: Currency
  rates: Record<string, Currency>
  setCurrency: (code: string) => void
  setRates: (rates: Currency[]) => void
  convert: (pkrAmount: number) => number
  format: (pkrAmount: number) => string
}

export const useCurrencyStore = create<CurrencyStore>()(
  persist(
    (set, get) => ({
      selected: PKR_DEFAULT,
      rates: DEFAULT_RATES,

      setCurrency: (code: string) => {
        const fromConstants = CURRENCIES.find((c) => c.code === code)
        const fromRates = get().rates[code]
        const currency = fromRates ?? fromConstants ?? PKR_DEFAULT

        // Force a new object reference so Zustand detects the change
        set({ selected: { ...currency } })

        if (typeof document !== 'undefined') {
          const maxAge = 60 * 60 * 24 * 365
          document.cookie = `tb_currency=${code}; path=/; max-age=${maxAge}; SameSite=Lax`
        }
      },

      setRates: (ratesArray) => {
        const ratesMap: Record<string, Currency> = { PKR: PKR_DEFAULT }
        for (const r of ratesArray) {
          ratesMap[r.code] = r
        }
        set((state) => ({
          rates: ratesMap,
          selected: ratesMap[state.selected.code] ?? PKR_DEFAULT,
        }))
      },

      convert: (pkrAmount) => {
        return pkrAmount * get().selected.rate
      },

      format: (pkrAmount) => {
        return formatPrice(pkrAmount, get().selected)
      },
    }),
    {
      name: 'tb-currency',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ selected: state.selected }),
      migrate: (persistedState, version) => {
        // Wipe old version 0 data — forces fresh state
        if (version === 0) {
          return { selected: PKR_DEFAULT }
        }
        return persistedState as { selected: Currency }
      },
    }
  )
)