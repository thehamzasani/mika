// src/app/(shop)/fabric-care/page.tsx
import type { Metadata } from 'next'
import { InfoPage } from '@/components/shared/InfoPage'

export const metadata: Metadata = {
  title: 'Fabric & Care',
  description:
    'Simple fabric care tips to keep your Mika frocks soft, bright and twirl-ready for longer.',
}

export default function FabricCarePage() {
  return (
    <InfoPage
      eyebrow="Fabric Care"
      title="Fabric & Care"
      intro="Little frocks work hard — spinning, twirling and playing. A little care keeps the colours bright and the fabric soft wash after wash."
      sections={[
        {
          heading: 'Washing',
          bullets: [
            'Always check the care instructions printed on the product page first.',
            'Wash gentle in cold water, inside out, on a delicate cycle.',
            'Use a mild detergent and skip bleach or harsh stain removers.',
            'Wash bright and deep colours separately for the first few washes.',
          ],
        },
        {
          heading: 'Drying & ironing',
          bullets: [
            'Dry in the shade to protect the colour and keep prints crisp.',
            'Avoid the tumble dryer where possible — line drying is gentler on fabric and trims.',
            'Iron on low heat, inside out, and avoid pressing directly over embellishments or prints.',
          ],
        },
        {
          heading: 'Storing',
          bullets: [
            'Store clean and fully dry, folded neatly or hung on a padded hanger.',
            'Keep away from damp cupboards to prevent musty smells.',
          ],
        },
      ]}
    />
  )
}
