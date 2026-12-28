// src/components/shared/WavyDivider.tsx
import { cn } from '@/lib/utils'

type DividerTone = 'cream' | 'blush' | 'mint' | 'butter' | 'white'

const TONE_FILLS: Record<DividerTone, string> = {
  cream: '#FFF9F3',
  blush: '#FFECEE',
  mint: '#D5F9E6',
  butter: '#FFEFCF',
  white: '#FFFFFF',
}

interface WavyDividerProps {
  /** Fill colour of the wave — use the colour of the surface it sits on. */
  tone?: DividerTone
  /** Flip the wave vertically for the bottom edge of a section. */
  flip?: boolean
  className?: string
}

/**
 * Soft scalloped wave divider that echoes a dress hem.
 * Decorative only — hidden from assistive tech.
 */
export function WavyDivider({
  tone = 'cream',
  flip = false,
  className,
}: WavyDividerProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1440 48"
      preserveAspectRatio="none"
      className={cn('block h-6 w-full sm:h-8', flip && 'rotate-180', className)}
    >
      <path
        d="M0,24 C180,44 360,4 540,20 C720,36 900,4 1080,18 C1260,32 1380,22 1440,14 L1440,48 L0,48 Z"
        fill={TONE_FILLS[tone]}
      />
    </svg>
  )
}
