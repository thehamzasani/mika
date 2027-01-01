export interface OccasionDeckItem {
  id: string
  name: string
  slug: string
  description: string | null
}

export interface OccasionCardTheme {
  image: string
  imagePosition: string
  tagline: string
  card: string
  title: string
  body: string
  button: string
}

export const OCCASION_CARD_THEMES: Record<string, OccasionCardTheme> = {
  eid: {
    image: '/images/shopBySectionImages/eid_occasion_frock/screen.jpeg',
    imagePosition: '50% 45%',
    tagline: 'Velvet & gold-trimmed heirloom frocks',
    card: 'bg-butter-tint',
    title: 'text-butter-foreground',
    body: 'text-butter-foreground',
    button: 'bg-butter text-butter-foreground',
  },
  birthday: {
    image: '/images/shopBySectionImages/birthday_occasion_frock/screen.jpeg',
    imagePosition: '50% 42%',
    tagline: 'Tulle, satin ribbons & party twirls',
    card: 'bg-blush-tint',
    title: 'text-plum',
    body: 'text-plum',
    button: 'bg-blush text-plum',
  },
  wedding: {
    image: '/images/shopBySectionImages/wedding_occasion_frock/screen.jpeg',
    imagePosition: '50% 44%',
    tagline: 'Heirloom lace & organza silhouettes',
    card: 'bg-[#F3E8FF]',
    title: 'text-plum',
    body: 'text-plum',
    button: 'bg-plum text-cream',
  },
  everyday: {
    image: '/images/shopBySectionImages/everyday_occasion_frock/screen.jpeg',
    imagePosition: '50% 38%',
    tagline: 'Breezy organic cotton for sunny play',
    card: 'bg-mint-tint',
    title: 'text-mint-foreground',
    body: 'text-mint-foreground',
    button: 'bg-mint text-mint-foreground',
  },
}

export const FALLBACK_OCCASION_THEMES: Omit<OccasionCardTheme, 'tagline'>[] = [
  {
    image: '/images/shopBySectionImages/birthday_occasion_frock/screen.jpeg',
    imagePosition: '50% 42%',
    card: 'bg-blush-tint',
    title: 'text-plum',
    body: 'text-plum',
    button: 'bg-blush text-plum',
  },
  {
    image: '/images/shopBySectionImages/eid_occasion_frock/screen.jpeg',
    imagePosition: '50% 45%',
    card: 'bg-butter-tint',
    title: 'text-butter-foreground',
    body: 'text-butter-foreground',
    button: 'bg-butter text-butter-foreground',
  },
  {
    image: '/images/shopBySectionImages/wedding_occasion_frock/screen.jpeg',
    imagePosition: '50% 44%',
    card: 'bg-[#F3E8FF]',
    title: 'text-plum',
    body: 'text-plum',
    button: 'bg-plum text-cream',
  },
  {
    image: '/images/shopBySectionImages/everyday_occasion_frock/screen.jpeg',
    imagePosition: '50% 38%',
    card: 'bg-mint-tint',
    title: 'text-mint-foreground',
    body: 'text-mint-foreground',
    button: 'bg-mint text-mint-foreground',
  },
]

export function getOccasionCardTheme(
  occasion: OccasionDeckItem,
  index: number
): OccasionCardTheme {
  const known = OCCASION_CARD_THEMES[occasion.slug]
  if (known) return known

  const fallback =
    FALLBACK_OCCASION_THEMES[index % FALLBACK_OCCASION_THEMES.length]
  return {
    ...fallback,
    tagline:
      occasion.description ??
      `Frocks for every ${occasion.name.toLowerCase()} moment.`,
  }
}
