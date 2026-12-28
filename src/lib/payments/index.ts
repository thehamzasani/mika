// src/lib/payments/index.ts

export interface PaymentMethod {
  id:          'COD' | 'JAZZCASH' | 'EASYPAISA' | 'HBL_TRANSFER'
  label:       string
  shortLabel:  string
  description: string
  icon:        string
  enabled:     boolean
}

export function getEnabledPaymentMethods(): PaymentMethod[] {
  const methods: PaymentMethod[] = [
    {
      id:          'COD',
      label:       'Cash on Delivery',
      shortLabel:  'COD',
      description: 'Pay when your order arrives. Our team will call to confirm.',
      icon:        '💵',
      enabled:     process.env.NEXT_PUBLIC_COD_ENABLED === 'true',
    },
    {
      id:          'JAZZCASH',
      label:       'JazzCash',
      shortLabel:  'JazzCash',
      description: 'Pay instantly with your JazzCash mobile wallet.',
      icon:        '📱',
      enabled:     process.env.NEXT_PUBLIC_JAZZCASH_ENABLED === 'true',
    },
    {
      id:          'EASYPAISA',
      label:       'Easypaisa',
      shortLabel:  'Easypaisa',
      description: 'Pay securely with your Easypaisa mobile account.',
      icon:        '📲',
      enabled:     process.env.NEXT_PUBLIC_EASYPAISA_ENABLED === 'true',
    },
    {
      id:          'HBL_TRANSFER',
      label:       'HBL Bank Transfer',
      shortLabel:  'Bank Transfer',
      description: 'Transfer to our HBL account and upload your receipt.',
      icon:        '🏦',
      enabled:     process.env.NEXT_PUBLIC_HBL_ENABLED === 'true',
    },
  ]

  // COD is always shown — fallback if env var missing
  return methods.map((m) => ({
    ...m,
    enabled: m.id === 'COD' ? true : m.enabled,
  })).filter((m) => m.enabled)
}