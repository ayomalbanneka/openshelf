'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { Cover } from '@/components/catalog/Cover';
import { ProgressBar } from '@/components/catalog/ProgressBar';
import { typeMeta } from '@/lib/resource-meta';
import type { ResourceType } from '@/types';
import { cn } from '@/lib/utils';

export interface ProgressItem {
  id: string;
  currentPage: number;
  totalPages?: number;
  percentage: number;
  lastReadAt: string;
  resource: {
    id: string;
    title: string;
    slug: string;
    type: ResourceType;
    language?: string;
    thumbnailUrl?: string;
    author?: string;
    pageCount?: number;
  };
}

export function useContinueReading() {
  const user = useAuthStore((s) => s.user);
  const [items, setItems] = useState<ProgressItem[] | null>(null);
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    let active = true;
    api.progress
      .getMine()
      .then((data: ProgressItem[]) => active && setItems(Array.isArray(data) ? data : []))
      .catch(() => active && setItems([]));
    return () => {
      active = false;
    };
  }, [userId]);

  return userId ? items : [];
}

function progressText(item: ProgressItem) {
  const pct = Math.round(item.percentage);
  if (item.currentPage && item.totalPages)
    return `Page ${item.currentPage} of ${item.totalPages} · ${pct}%`;
  return `${pct}% done`;
}

export function ContinueReadingList({
  items,
  layout = 'rows',
}: {
  items: ProgressItem[];
  layout?: 'rows' | 'strip';
}) {
  return (
    <ul
      className={cn(
        layout === 'strip'
          ? 'no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3'
          : 'grid grid-cols-1 gap-x-8 border-t border-rule sm:grid-cols-2'
      )}
    >
      {items.map((item) => {
        const meta = typeMeta(item.resource.type);
        const verb = item.resource.type === 'AUDIO' ? 'Keep listening' : 'Continue';
        return (
          <li
            key={item.id}
            className={cn(
              layout === 'strip'
                ? 'w-[85%] shrink-0 snap-start rounded-control border border-rule bg-surface sm:w-auto'
                : 'border-b border-rule'
            )}
          >
            <article
              className={cn('group relative flex gap-3', layout === 'strip' ? 'p-3' : 'py-3')}
            >
              <div className="w-12 shrink-0">
                <Cover
                  resource={item.resource}
                  sizes="48px"
                  scale="sm"
                  className="ring-1 ring-rule"
                />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <h3 className="font-display text-base font-semibold leading-snug line-clamp-2">
                  <Link
                    href={`/resources/${item.resource.slug}`}
                    prefetch={false}
                    className="stretched-link decoration-1 underline-offset-3 group-hover:underline"
                  >
                    <span className="sr-only">{verb}: </span>
                    {item.resource.title}
                  </Link>
                </h3>
                <p className="font-mono text-xs text-ink-2 tabular">{progressText(item)}</p>
                <ProgressBar
                  value={item.percentage}
                  label={`${meta.label} progress`}
                  className="mt-1"
                />
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}

/** Continue reading strip for the top of Browse. Renders nothing if there's nothing in progress. */
export function ContinueReading() {
  const items = useContinueReading();
  if (!items || items.length === 0) return null;
  return (
    <section aria-labelledby="continue-heading" className="mb-8">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 id="continue-heading" className="font-display text-2xl font-semibold">
          Continue reading
        </h2>
        <Link href="/library" className="prose-link text-sm font-semibold">
          Your library
        </Link>
      </div>
      <ContinueReadingList items={items.slice(0, 3)} layout="strip" />
    </section>
  );
}
