// src/components/layout/AnnouncementBar.tsx
import { db } from '@/lib/db'

async function getFreeThreshold(): Promise<number> {
  try {
    const settings = await db.deliverySettings.findFirst({
      select: { freeThreshold: true, freeEnabled: true },
    })
    if (!settings?.freeEnabled) return 0
    return Number(settings.freeThreshold)
  } catch {
    return 5000
  }
}

export async function AnnouncementBar() {
  const threshold = await getFreeThreshold()

  return (
    <div className="bg-brand-dark text-white text-center text-xs py-1.5 px-4">
      {threshold > 0 ? (
        <>
          Free delivery on orders above{' '}
          <span className="text-yellow-300 font-bold">
            Rs. {threshold.toLocaleString('en-PK')}
          </span>
          {' · '}
        </>
      ) : null}
      COD available nationwide
      {' · '}
      <span className="text-yellow-300 font-bold">
        JazzCash &amp; Easypaisa
      </span>{' '}
      accepted
    </div>
  )
}