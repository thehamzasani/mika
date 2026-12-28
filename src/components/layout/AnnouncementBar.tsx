// src/components/layout/AnnouncementBar.tsx
import { db } from '@/lib/db'
import { brand } from '@/config/brand'

async function getStorefrontSettings(): Promise<{
  threshold: number
  codEnabled: boolean
}> {
  try {
    const [delivery, cod] = await Promise.all([
      db.deliverySettings.findFirst({
        select: { freeThreshold: true, freeEnabled: true },
      }),
      db.codSettings.findFirst({ select: { enabled: true } }),
    ])
    return {
      threshold:
        delivery?.freeEnabled ? Number(delivery.freeThreshold ?? 0) : 0,
      codEnabled: cod?.enabled ?? true,
    }
  } catch {
    return { threshold: 0, codEnabled: true }
  }
}

export async function AnnouncementBar() {
  const { threshold, codEnabled } = await getStorefrontSettings()

  const messages: string[] = []
  if (threshold > 0) {
    messages.push(
      `Free delivery on orders above Rs. ${threshold.toLocaleString('en-PK')}`
    )
  }
  if (codEnabled) messages.push('Cash on Delivery available across Pakistan')
  if (messages.length === 0) {
    messages.push(`Handcrafted frocks by ${brand.name}`)
  }

  return (
    <div className="bg-plum text-cream">
      <div className="mx-auto flex max-w-container flex-wrap items-center justify-center gap-x-3 gap-y-0.5 px-5 py-2 text-center text-xs font-bold tracking-wide sm:px-6 lg:px-8">
        {messages.map((message, index) => (
          <span key={message} className="inline-flex items-center gap-2">
            {index > 0 && (
              <span
                className="hidden size-1.5 rounded-full bg-blush sm:inline-block"
                aria-hidden="true"
              />
            )}
            {message}
          </span>
        ))}
      </div>
    </div>
  )
}
