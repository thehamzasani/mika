// src/lib/payments/hbl.ts
import { brand } from '@/config/brand'

export function isEnabled(): boolean {
  return process.env.NEXT_PUBLIC_HBL_ENABLED === 'true'
}

export interface HBLBankDetails {
  accountTitle:  string
  accountNumber: string
  iban:          string
  branchCode:    string
  branchName:    string
  bankName:      string
}

export function getBankDetails(): HBLBankDetails {
  return {
    accountTitle:  process.env.HBL_ACCOUNT_TITLE  ?? brand.name,
    accountNumber: process.env.HBL_ACCOUNT_NUMBER ?? '',
    iban:          process.env.HBL_IBAN            ?? '',
    branchCode:    process.env.HBL_BRANCH_CODE     ?? '',
    branchName:    process.env.HBL_BRANCH_NAME     ?? '',
    bankName:      'Habib Bank Limited (HBL)',
  }
}