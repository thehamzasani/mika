// src/app/api/auth/register/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import type { ApiResponse } from '@/types'
import { sendWelcomeEmail } from '@/lib/emails'

const registerSchema = z.object({
  name: z.string().min(2).max(60),
  email: z.string().email(),
  phone: z.string().regex(/^03[0-9]{9}$/, 'Invalid Pakistani mobile number'),
  password: z
    .string()
    .min(8)
    .regex(/[A-Z]/, 'Must contain uppercase')
    .regex(/[0-9]/, 'Must contain number'),
})

export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse<{ userId: string }>>> {
  try {
    const body: unknown = await request.json()
    const parsed = registerSchema.safeParse(body)

    if (!parsed.success) {
      const firstError = parsed.error.errors[0]
      return NextResponse.json(
        { success: false, error: firstError?.message ?? 'Invalid input' },
        { status: 400 }
      )
    }

    const { name, email, phone, password } = parsed.data

    // Check email uniqueness
    const existingUser = await db.user.findUnique({
      where: { email },
      select: { id: true },
    })

    if (existingUser) {
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists' },
        { status: 409 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create user
    const user = await db.user.create({
      data: {
        name,
        email,
        phone,
        password: hashedPassword,
        role: 'CUSTOMER',
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    })
    // Send welcome email — non-blocking, never throw
    sendWelcomeEmail({ name: user.name, email: user.email }).catch(() => { })

    return NextResponse.json(
      { success: true, data: { userId: user.id } },
      { status: 201 }
    )
  } catch (error) {
    console.error('[/api/auth/register]', error)
    return NextResponse.json(
      { success: false, error: 'Registration failed. Please try again.' },
      { status: 500 }
    )
  }
}