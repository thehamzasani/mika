// src/app/api/admin/notices/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { noticeSchema, baseNoticeSchema } from '@/lib/validations/notice'
import type { ApiResponse } from '@/types'

export const dynamic = 'force-dynamic'

export async function PATCH(
    request: NextRequest,
    { params }: { params: { id: string } }
): Promise<NextResponse> {
    try {
        const session = await auth()
        if (!session?.user || session.user.role !== 'ADMIN') {
            return NextResponse.json<ApiResponse<never>>(
                { success: false, error: 'Forbidden' },
                { status: 403 }
            )
        }

        const body = await request.json()
        const parsed = baseNoticeSchema.partial().safeParse(body)
        if (!parsed.success) {
            return NextResponse.json<ApiResponse<never>>(
                { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' },
                { status: 400 }
            )
        }
        const dforValidation = parsed.data

        // manual validation (simple)
        if (dforValidation.showFrom && dforValidation.expiresAt) {
            if (new Date(dforValidation.showFrom) >= new Date(dforValidation.expiresAt)) {
                return NextResponse.json({ success: false, error: 'Invalid date range' }, { status: 400 })
            }
        }

        const d = parsed.data
        const notice = await db.checkoutNotice.update({
            where: { id: params.id },
            data: {
                ...(d.type !== undefined ? { type: d.type } : {}),
                ...(d.title !== undefined ? { title: d.title } : {}),
                ...(d.message !== undefined ? { message: d.message } : {}),
                ...(d.isDismissible !== undefined ? { isDismissible: d.isDismissible } : {}),
                ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
                ...(d.sortOrder !== undefined ? { sortOrder: d.sortOrder } : {}),
                ...(d.showFrom !== undefined ? { showFrom: d.showFrom ? new Date(d.showFrom) : null } : {}),
                ...(d.expiresAt !== undefined ? { expiresAt: d.expiresAt ? new Date(d.expiresAt) : null } : {}),
            },
        })

        return NextResponse.json<ApiResponse<typeof notice>>({ success: true, data: notice })
    } catch (error) {
        console.error('[PATCH /api/admin/notices/[id]]', error)
        return NextResponse.json<ApiResponse<never>>(
            { success: false, error: 'Failed to update notice' },
            { status: 500 }
        )
    }
}

export async function DELETE(
    _request: NextRequest,
    { params }: { params: { id: string } }
): Promise<NextResponse> {
    try {
        const session = await auth()
        if (!session?.user || session.user.role !== 'ADMIN') {
            return NextResponse.json<ApiResponse<never>>(
                { success: false, error: 'Forbidden' },
                { status: 403 }
            )
        }

        await db.checkoutNotice.delete({ where: { id: params.id } })

        return NextResponse.json<ApiResponse<{ id: string }>>({
            success: true,
            data: { id: params.id },
        })
    } catch (error) {
        console.error('[DELETE /api/admin/notices/[id]]', error)
        return NextResponse.json<ApiResponse<never>>(
            { success: false, error: 'Failed to delete notice' },
            { status: 500 }
        )
    }
}