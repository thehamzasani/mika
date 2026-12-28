// src/app/api/auth/forgot-password/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import crypto from 'crypto'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'

const forgotSchema = z.object({
  email: z.string().email(),
})

export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse<{ message: string }>>> {
  try {
    const body: unknown = await request.json()
    const parsed = forgotSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Please provide a valid email address' },
        { status: 400 }
      )
    }

    const { email } = parsed.data

    // Find user — always return success even if email not found (security)
    const user = await db.user.findUnique({
      where: { email },
      select: { id: true, name: true, email: true },
    })

    if (!user) {
      // Return success to prevent email enumeration
      return NextResponse.json({
        success: true,
        data: { message: 'If this email exists, a reset link has been sent.' },
      })
    }

    // Generate secure token
    const token = crypto.randomBytes(32).toString('hex')
    const expires = new Date(Date.now() + 60 * 60 * 1000) // 1 hour

    // Delete any existing token for this email
    await db.verificationToken.deleteMany({
      where: { identifier: email },
    })

    // Store new token
    await db.verificationToken.create({
      data: {
        identifier: email,
        token,
        expires,
      },
    })

    // Send email via Resend
    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${token}&email=${encodeURIComponent(email)}`

    try {
      const { Resend } = await import('resend')
      const resend = new Resend(process.env.RESEND_API_KEY)

      await resend.emails.send({
        from: process.env.EMAIL_FROM ?? 'noreply@techbazaar.pk',
        to: email,
        subject: 'Reset your TechBazaar PK password',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="font-family: Inter, system-ui, sans-serif; background: #f5f7fa; margin: 0; padding: 40px 20px;">
            <div style="max-width: 520px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
              <!-- Header -->
              <div style="background: #1557a0; padding: 24px 32px;">
                <h1 style="margin: 0; color: #ffffff; font-size: 20px; font-weight: 700;">
                  TechBazaar<span style="color: #f97316;">.</span>PK
                </h1>
              </div>
              <!-- Body -->
              <div style="padding: 32px;">
                <h2 style="margin: 0 0 12px; color: #1a1a2e; font-size: 18px;">Reset your password</h2>
                <p style="margin: 0 0 8px; color: #6b7280; font-size: 14px;">Hi ${user.name ?? 'there'},</p>
                <p style="margin: 0 0 24px; color: #6b7280; font-size: 14px; line-height: 1.6;">
                  We received a request to reset the password for your TechBazaar PK account.
                  Click the button below to choose a new password.
                </p>
                
                  href="${resetUrl}"
                  style="display: inline-block; background: #1557a0; color: #ffffff; font-weight: 600; font-size: 14px; padding: 12px 28px; border-radius: 4px; text-decoration: none;"
                >
                  Reset Password
                </a>
                <p style="margin: 24px 0 0; color: #9ca3af; font-size: 12px; line-height: 1.6;">
                  This link expires in <strong>1 hour</strong>. If you didn't request a password reset, you can safely ignore this email.
                </p>
                <p style="margin: 8px 0 0; color: #9ca3af; font-size: 12px;">
                  Or copy this URL: <span style="color: #1557a0;">${resetUrl}</span>
                </p>
              </div>
              <!-- Footer -->
              <div style="background: #f5f7fa; padding: 16px 32px; border-top: 1px solid #e2e8f0;">
                <p style="margin: 0; color: #9ca3af; font-size: 11px; text-align: center;">
                  © ${new Date().getFullYear()} TechBazaar PK · Pakistan's Trusted Computer Store
                </p>
              </div>
            </div>
          </body>
          </html>
        `,
      })
    } catch (emailError) {
      console.error('[forgot-password] Email send failed:', emailError)
      // Don't expose email failure to client — token is still stored
      // Admin should check email provider settings
    }

    return NextResponse.json({
      success: true,
      data: { message: 'If this email exists, a reset link has been sent.' },
    })
  } catch (error) {
    console.error('[/api/auth/forgot-password]', error)
    return NextResponse.json(
      { success: false, error: 'Something went wrong. Please try again.' },
      { status: 500 }
    )
  }
}