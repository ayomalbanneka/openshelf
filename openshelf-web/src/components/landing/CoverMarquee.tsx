'use client';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { Pause, Play } from 'lucide-react';
import { Cover } from '@/components/catalog/Cover';
import type { CatalogResource } from '@/components/catalog/types';
import { Container } from '@/components/ui/Container';

function Row({
  items,
  reverse,
  decorative,
  eager = 0,
}: {
  items: CatalogResource[];
  reverse?: boolean;
  /** A row that repeats items already listed: hidden from keyboard and screen readers. */
  decorative?: boolean;
  /** How many covers at the start load straight away (the first row is often the LCP). */
  eager?: number;
}) {
  // Two copies side by side; the row slides by exactly one copy and starts over.
  // Only the first copy is reachable by keyboard and screen readers.
  const duration = `${Math.max(30, items.length * 6)}s`;
  return (
    <div className="overflow-hidden">
      <ul
        className="marquee gap-4 py-2"
        data-reverse={reverse || undefined}
        style={{ '--marquee-duration': duration } as React.CSSProperties}
      >
        {[0, 1].map((copy) =>
          items.map((r, i) => (
            <li
              key={`${copy}-${r.id}`}
              className="w-32 shrink-0 sm:w-36"
              aria-hidden={decorative || copy === 1 || undefined}
              inert={decorative || copy === 1 || undefined}
            >
              <Link
                href={`/resources/${r.slug}`}
                className="group block rounded-cover no-underline"
                aria-label={r.title}
              >
                <Cover
                  resource={r}
                  sizes="144px"
                  // The reversed row starts on its second copy, so both copies' first covers can be on screen.
                  priority={i < eager}
                  className="transition-transform duration-200 group-hover:-translate-y-1"
                />
              </Link>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

/** Recent covers drifting sideways, with a pause button (WCAG 2.2.2). */
export function CoverMarquee({
  items,
  eyebrow,
  title,
  headingId,
}: {
  items: CatalogResource[];
  eyebrow: string;
  title: string;
  headingId: string;
}) {
  const t = useTranslations('landing');
  const [paused, setPaused] = useState(false);
  if (items.length < 4) return null;
  const half = Math.ceil(items.length / 2);
  const top = items.slice(0, half);
  const split = items.length >= 10;
  const bottom = split ? items.slice(half) : [...items].reverse();

  return (
    <div className="marquee-wrap" data-paused={paused || undefined}>
      <Container className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 max-w-[40rem]">
          <p className="mb-2 font-mono text-xs uppercase tracking-[0.08em] text-ink-2">{eyebrow}</p>
          <h2
            id={headingId}
            className="font-display text-3xl font-semibold tracking-tight sm:text-4xl"
          >
            {title}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? t('playFull') : t('pauseFull')}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-control border border-field bg-surface px-3 text-sm font-semibold hover:border-ink"
        >
          {paused ? (
            <Play className="size-4" aria-hidden />
          ) : (
            <Pause className="size-4" aria-hidden />
          )}
          {paused ? t('play') : t('pause')}
        </button>
      </Container>
      <div className="flex flex-col gap-2 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
        <Row items={split ? top : items} eager={4} />
        <Row items={bottom} reverse decorative={!split} eager={4} />
      </div>
    </div>
  );
}
