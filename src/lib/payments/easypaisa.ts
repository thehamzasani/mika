// src/lib/payments/easypaisa.ts
import crypto from 'crypto'

export function isEnabled(): boolean {
  return process.env.NEXT_PUBLIC_EASYPAISA_ENABLED === 'true'
}

function buildEasypaisaHash(params: Record<string, string>, hashKey: string): string {
  // Easypaisa: sort keys alphabetically, join values with &
  const sorted = Object.entries(params)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, v]) => v)
    .join('&')

  return crypto
    .createHmac('sha256', Buffer.from(hashKey, 'utf8'))
    .update(sorted)
    .digest('hex')
}

export interface EasypaisaRequest {
  storeId:        string
  orderId:        string
  transactionAmount: string
  mobileAccountNo: string
  emailAddress:   string
  transactionType: string
  tokenExpiry:    string
  encryptedHashRequest: string
  merchantPaymentMethod: string
  language:       string
  postBackURL:    string
}

export function buildEasypaisaRequest(params: {
  orderId:       string
  orderNumber:   string
  amountPKR:     number
  mobileNumber:  string
  email:         string
}): EasypaisaRequest {
  const storeId   = process.env.EASYPAISA_STORE_ID      ?? ''
  const hashKey   = process.env.EASYPAISA_HASH_KEY       ?? ''
  const returnUrl = process.env.EASYPAISA_RETURN_URL     ?? ''

  const expiry = new Date(Date.now() + 30 * 60 * 1000)
  const tokenExpiry = expiry.toISOString().slice(0, 16).replace('T', ' ')

  const hashParams: Record<string, string> = {
    amount:         params.amountPKR.toFixed(2),
    email:          params.email,
    merchantpaymentmethod: 'MA',
    orderrefnum:    params.orderNumber,
    postbackurl:    returnUrl,
    storeid:        storeId,
    tokenexpiry:    tokenExpiry,
    transactiontype: 'MA',
  }

  const hash = buildEasypaisaHash(hashParams, hashKey)

  return {
    storeId,
    orderId:           params.orderNumber,
    transactionAmount: params.amountPKR.toFixed(2),
    mobileAccountNo:   params.mobileNumber,
    emailAddress:      params.email,
    transactionType:   'MA',
    tokenExpiry,
    encryptedHashRequest: hash,
    merchantPaymentMethod: 'MA',
    language:          'EN',
    postBackURL:       returnUrl,
  }
}

export function verifyEasypaisaCallback(
  params: Record<string, string>
): boolean {
  const hashKey = process.env.EASYPAISA_HASH_KEY ?? ''

  const statusCode    = params['responseCode']
  const statusMessage = params['responseDesc']
  const orderId       = params['orderRefNumber']
  const amount        = params['transactionAmount']
  const token         = params['token']

  if (!statusCode || !orderId) return false

  // Verify response hash
  const hashParams: Record<string, string> = {
    amount:          amount ?? '',
    orderRefNumber:  orderId,
    responseCode:    statusCode,
    responseDesc:    statusMessage ?? '',
    token:           token ?? '',
  }

  const expectedHash = buildEasypaisaHash(hashParams, hashKey)
  const receivedHash = params['signature'] ?? ''

  if (!receivedHash) return statusCode === '0000' // fallback: just check response code

  try {
    return crypto.timingSafeEqual(
      Buffer.from(receivedHash.toLowerCase()),
      Buffer.from(expectedHash.toLowerCase())
    )
  } catch {
    return false
  }
}