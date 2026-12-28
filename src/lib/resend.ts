// src/lib/resend.ts
import { Resend } from 'resend'
import type { ReactElement } from 'react'

const globalForResend = globalThis as unknown as {
  resend: Resend | undefined
}

export const resend =
  globalForResend.resend ??
  new Resend(process.env.RESEND_API_KEY)

if (process.env.NODE_ENV !== 'production') {
  globalForResend.resend = resend
}

interface SendEmailOptions {
  to: string | string[]
  subject: string
  react: ReactElement
  from?: string
  replyTo?: string
}

interface SendEmailResult {
  success: boolean
  id?: string
  error?: string
}

export async function sendEmail({
  to,
  subject,
  react,
  from,
  replyTo,
}: SendEmailOptions): Promise<SendEmailResult> {
  try {
    const { data, error } = await resend.emails.send({
      from: from ?? process.env.EMAIL_FROM ?? 'noreply@techbazaar.pk',
      to: Array.isArray(to) ? to : [to],
      subject,
      react,
      replyTo: replyTo ?? process.env.NEXT_PUBLIC_STORE_EMAIL,
    })

    if (error) {
      return { success: false, error: error.message }
    }

    return { success: true, id: data?.id }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to send email',
    }
  }
}