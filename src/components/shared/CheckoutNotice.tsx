// src/components/shared/CheckoutNotice.tsx
import { db } from '@/lib/db'
import { DismissibleNotice } from './DismissibleNotice'

async function getActiveNotices() {
  const now = new Date()
  return db.checkoutNotice.findMany({
    where: {
      isActive: true,
      OR: [{ showFrom: null }, { showFrom: { lte: now } }],
      AND: [
        { OR: [{ expiresAt: null }, { expiresAt: { gte: now } }] },
      ],
    },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    take: 5,
  })
}

export async function CheckoutNotices() {
  let notices: Awaited<ReturnType<typeof getActiveNotices>> = []

  try {
    notices = await getActiveNotices()
  } catch {
    return null
  }

  if (notices.length === 0) return null

  return (
    <div className="space-y-2">
      {notices.map((notice) => (
        <DismissibleNotice
          key={notice.id}
          id={notice.id}
          type={notice.type}
          title={notice.title}
          message={notice.message}
          isDismissible={notice.isDismissible}
        />
      ))}
    </div>
  )
}