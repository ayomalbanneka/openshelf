import {
  BookOpen,
  Download,
  Eye,
  Heart,
  Library,
  Sparkles,
  Star,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Badge {
  id: string;
  label: string;
  description: string;
  icon: string;
  tier: 'bronze' | 'silver' | 'gold' | 'supporter' | 'patron';
  awardedAt: string | null;
}

const ICONS: Record<string, React.ElementType> = {
  upload: Upload,
  'trending-up': TrendingUp,
  library: Library,
  eye: Eye,
  'book-open': BookOpen,
  download: Download,
  star: Star,
  heart: Heart,
  sparkles: Sparkles,
};

// The tier is written out; the ring colour only repeats it.
const TIER: Record<Badge['tier'], { name: string; ring: string }> = {
  bronze: { name: 'Bronze', ring: 'ring-type-exam' },
  silver: { name: 'Silver', ring: 'ring-type-document' },
  gold: { name: 'Gold', ring: 'ring-highlight' },
  supporter: { name: 'Supporter', ring: 'ring-type-book' },
  patron: { name: 'Patron', ring: 'ring-type-audio' },
};

/** Badges with their meaning visible, not hidden in a hover tooltip phones can't reach. */
export function BadgeList({
  badges,
  headingLevel = 2,
}: {
  badges?: Badge[];
  headingLevel?: 2 | 3;
}) {
  if (!badges?.length) return null;
  const H = `h${headingLevel}` as const;
  return (
    <section aria-labelledby="badges-title">
      <H id="badges-title" className="mb-3 font-display text-xl font-semibold">
        Badges
      </H>
      <ul className="grid gap-3 sm:grid-cols-2">
        {badges.map((b) => {
          const Icon = ICONS[b.icon] ?? Star;
          const tier = TIER[b.tier] ?? TIER.bronze;
          const date = b.awardedAt
            ? new Date(b.awardedAt).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'short',
              })
            : null;
          return (
            <li key={b.id} className="flex items-start gap-3">
              <span
                aria-hidden
                className={cn(
                  'mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-surface ring-2 ring-inset',
                  tier.ring
                )}
              >
                <Icon className="size-[18px]" strokeWidth={1.75} />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold">{b.label}</span>
                <span className="block text-sm text-ink-2">{b.description}</span>
                <span className="mt-0.5 block font-mono text-xs uppercase text-ink-2">
                  {tier.name}
                  {date && ` · ${date}`}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
