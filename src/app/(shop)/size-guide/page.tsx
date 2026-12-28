// src/app/(shop)/size-guide/page.tsx
import type { Metadata } from 'next'
import { db } from '@/lib/db'
import { InfoPage } from '@/components/shared/InfoPage'

export const metadata: Metadata = {
  title: 'Size Guide',
  description:
    'Find the right Mika frock size by age band, from 0-1Y to 11-12Y, and check each product’s chest and length chart.',
}

export const dynamic = 'force-dynamic'

const AGE_LABELS: Record<string, string> = {
  '0-2': '0–2 years',
  '2-4': '2–4 years',
  '4-6': '4–6 years',
  '6-9': '6–9 years',
  '9-12': '9–12 years',
}

export default async function SizeGuidePage() {
  const sizes = await db.sizeOption
    .findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { label: 'asc' }],
      select: { id: true, label: true, ageGroup: true },
    })
    .catch(() => [])

  const groups = sizes.reduce<Record<string, string[]>>((acc, size) => {
    const key = size.ageGroup
    acc[key] = acc[key] ?? []
    acc[key].push(size.label)
    return acc
  }, {})

  return (
    <InfoPage
      eyebrow="Size Guide"
      title="Size Guide"
      intro="Every frock is cut for comfort and twirl room. Start with her age band, then check the size chart on each product page for exact chest and length measurements."
      sections={[
        {
          heading: 'How to choose',
          bullets: [
            'Pick the size that matches her current age band for a relaxed, comfortable fit.',
            'Each frock page has its own optional size chart with chest and length measurements — always check it before ordering.',
            'If she is between sizes, size up so she can wear it through the season.',
            'Not sure? Write to us with her age and measurement and we will help you pick.',
          ],
        },
        {
          heading: 'Measure at home',
          bullets: [
            'Chest: measure around the fullest part of the chest, keeping the tape level and snug but not tight.',
            'Length: measure from the shoulder seam down to where you want the hem to fall.',
            'Use a soft measuring tape and note measurements in inches or centimetres — each product chart shows its unit.',
          ],
        },
      ]}
    >
      {Object.keys(groups).length > 0 && (
        <section className="rounded-2xl border border-outline-variant bg-white p-5 shadow-soft sm:p-7">
          <h2 className="font-heading text-title-md font-semibold text-plum">
            Available sizes
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[420px] text-left text-body-md">
              <thead>
                <tr className="border-b border-outline-variant text-xs uppercase tracking-wide text-plum/60">
                  <th className="py-2 pr-4 font-bold">Age band</th>
                  <th className="py-2 font-bold">Sizes available</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60">
                {Object.entries(groups).map(([ageGroup, labels]) => (
                  <tr key={ageGroup}>
                    <td className="py-3 pr-4 font-semibold text-plum">
                      {AGE_LABELS[ageGroup] ?? `${ageGroup} years`}
                    </td>
                    <td className="py-3 text-plum/85">
                      {labels.join(', ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-body-sm text-muted-foreground">
            Sizes shown are the ones currently available in the store. Some
            frocks come in a subset of these sizes — check the size pills on
            each product page.
          </p>
        </section>
      )}
    </InfoPage>
  )
}
