'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LayoutGrid, List } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { SORTS, browseHref, type BrowseParams } from '@/lib/browse-params';

const SORT_KEY = {
  newest: 'sortNewest',
  popular: 'sortPopular',
  title: 'sortTitle',
  oldest: 'sortOldest',
} as const;

export function SortSelect({ params }: { params: BrowseParams }) {
  const t = useTranslations('browse');
  const router = useRouter();
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="sort" className="text-sm text-ink-2 max-sm:sr-only">
        {t('sort')}
      </label>
      <select
        id="sort"
        value={params.sort ?? 'newest'}
        onChange={(e) =>
          router.push(
            browseHref(params, { sort: e.target.value === 'newest' ? undefined : e.target.value }),
            { scroll: false }
          )
        }
        className="h-11 pointer-fine:h-9 rounded-control border border-field bg-surface px-2 text-sm font-semibold"
      >
        {SORTS.map((s) => (
          <option key={s.value} value={s.value}>
            {t(SORT_KEY[s.value as keyof typeof SORT_KEY])}
          </option>
        ))}
      </select>
    </div>
  );
}

export function ViewToggle({
  params,
  view,
}: {
  params: BrowseParams;
  view: 'list' | 'grid' | 'auto';
}) {
  const t = useTranslations('browse');
  const opt = (v: 'list' | 'grid', label: string, Icon: typeof List) => {
    // In auto mode, phones show the list and wider screens the grid.
    const active =
      view === v
        ? 'bg-ink text-paper'
        : view === 'auto'
          ? v === 'list'
            ? 'max-sm:bg-ink max-sm:text-paper'
            : 'sm:bg-ink sm:text-paper'
          : '';
    return (
      <Link
        href={browseHref(params, { view: v, page: params.page })}
        scroll={false}
        aria-label={label}
        title={label}
        aria-current={view === v ? 'true' : undefined}
        className={cn(
          'inline-flex size-11 pointer-fine:size-9 items-center justify-center text-ink hover:bg-sunken',
          active
        )}
      >
        <Icon className="size-4" aria-hidden />
      </Link>
    );
  };
  return (
    <div className="flex overflow-hidden rounded-control border border-field">
      {opt('list', t('listView'), List)}
      {opt('grid', t('gridView'), LayoutGrid)}
    </div>
  );
}
