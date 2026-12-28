// src/app/api/test-email/route.ts
import { NextResponse } from 'next/server'
import { resend } from '@/lib/resend'
import React from 'react'
import { WelcomeEmail } from '@/emails/WelcomeEmail'

export async function GET() {
  console.log('RESEND_API_KEY present:', !!process.env.RESEND_API_KEY)
  console.log('EMAIL_FROM:', process.env.EMAIL_FROM)
  
  try {
    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM ?? 'onboarding@resend.dev',
      to: ['megaslayer999@gmail.com'], // PUT YOUR REAL EMAIL HERE
      subject: 'TechBazaar PK — Test Email',
      react: React.createElement(WelcomeEmail, {
        name: 'Test User',
        email: 'test@example.com',
      }),
    })

    if (error) {
      console.error('Resend error:', error)
      return NextResponse.json({ success: false, error }, { status: 400 })
    }

    console.log('Email sent successfully, id:', data?.id)
    return NextResponse.json({ success: true, id: data?.id })
  } catch (err) {
    console.error('Exception:', err)
    return NextResponse.json(
      { success: false, error: String(err) },
      { status: 500 }
    )
  }
}