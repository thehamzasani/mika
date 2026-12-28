// src/lib/currency.ts
import { cookies } from 'next/headers'
import { db } from '@/lib/db'
import type { Currency } from '@/types'

const PKR_CURRENCY: Currency = {
  code: 'PKR',
  symbol: 'Rs.',
  flag: '🇵🇰',
  name: 'Pakistani Rupee',
  rate: 1,
}

export async function getServerCurrency(): Promise<Currency> {
  try {
    const cookieStore = cookies()
    const code = cookieStore.get('tb_currency')?.value ?? 'PKR'

    if (code === 'PKR') return PKR_CURRENCY

    const rate = await db.exchangeRate.findUnique({
      where: { currency: code },
      select: {
        currency: true,
        rate: true,
        symbol: true,
        flag: true,
        name: true,
      },
    })

    if (!rate) return PKR_CURRENCY

    return {
      code: rate.currency as Currency['code'],
      symbol: rate.symbol,
      flag: rate.flag,
      name: rate.name,
      rate: Number(rate.rate),
    }
  } catch {
    return PKR_CURRENCY
  }
}

export { PKR_CURRENCY }