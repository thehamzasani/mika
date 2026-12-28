// src/lib/payments/jazzcash.ts
import crypto from 'crypto'

export function isEnabled(): boolean {
  return process.env.NEXT_PUBLIC_JAZZCASH_ENABLED === 'true'
}

function buildHash(params: Record<string, string>, salt: string): string {
  // Sort pp_ params alphabetically, concatenate with & separator
  const sorted = Object.entries(params)
    .filter(([k]) => k.startsWith('pp_'))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, v]) => v)
    .join('&')

  const hashString = `${salt}&${sorted}`
  return crypto
    .createHmac('sha256', salt)
    .update(hashString)
    .digest('hex')
}

export interface JazzCashRequest {
  pp_Version:         string
  pp_TxnType:         string
  pp_Language:        string
  pp_MerchantID:      string
  pp_SubMerchantID:   string
  pp_Password:        string
  pp_BankID:          string
  pp_ProductID:       string
  pp_TxnRefNo:        string
  pp_Amount:          string
  pp_TxnCurrency:     string
  pp_TxnDateTime:     string
  pp_BillReference:   string
  pp_Description:     string
  pp_TxnExpiryDateTime: string
  pp_ReturnURL:       string
  pp_MobileNumber:    string
  pp_CNIC:            string
  pp_SecureHash:      string
}

export function buildJazzCashRequest(params: {
  orderId:       string
  orderNumber:   string
  amountPKR:     number
  mobileNumber:  string
  description:   string
}): JazzCashRequest {
  const merchantId = process.env.JAZZCASH_MERCHANT_ID ?? ''
  const password   = process.env.JAZZCASH_PASSWORD    ?? ''
  const salt       = process.env.JAZZCASH_INTEGRITY_SALT ?? ''
  const returnUrl  = process.env.JAZZCASH_RETURN_URL  ?? ''

  const now         = new Date()
  const expiry      = new Date(now.getTime() + 30 * 60 * 1000) // 30 min

  function formatDate(d: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
  }

  const txnDateTime     = formatDate(now)
  const txnExpiryDateTime = formatDate(expiry)
  const txnRefNo        = `T${params.orderId.slice(-8).toUpperCase()}${Date.now().toString().slice(-4)}`
  const amount          = Math.round(params.amountPKR * 100).toString() // in paisa

  const baseParams: Record<string, string> = {
    pp_Version:          '1.1',
    pp_TxnType:          'MWALLET',
    pp_Language:         'EN',
    pp_MerchantID:       merchantId,
    pp_SubMerchantID:    '',
    pp_Password:         password,
    pp_BankID:           'TBANK',
    pp_ProductID:        'RETL',
    pp_TxnRefNo:         txnRefNo,
    pp_Amount:           amount,
    pp_TxnCurrency:      'PKR',
    pp_TxnDateTime:      txnDateTime,
    pp_BillReference:    params.orderNumber,
    pp_Description:      params.description.slice(0, 100),
    pp_TxnExpiryDateTime: txnExpiryDateTime,
    pp_ReturnURL:        returnUrl,
    pp_MobileNumber:     params.mobileNumber.replace(/^0/, '92'),
    pp_CNIC:             '',
  }

  const secureHash = buildHash(baseParams, salt)

  return {
    ...baseParams,
    pp_SecureHash: secureHash,
  } as JazzCashRequest
}

export function verifyJazzCashCallback(
  params: Record<string, string>
): boolean {
  const salt = process.env.JAZZCASH_INTEGRITY_SALT ?? ''
  const receivedHash = params['pp_SecureHash']
  if (!receivedHash) return false

  const paramsWithoutHash = { ...params }
  delete paramsWithoutHash['pp_SecureHash']

  const expectedHash = buildHash(paramsWithoutHash, salt)
  return crypto.timingSafeEqual(
    Buffer.from(receivedHash.toLowerCase()),
    Buffer.from(expectedHash.toLowerCase())
  )
}