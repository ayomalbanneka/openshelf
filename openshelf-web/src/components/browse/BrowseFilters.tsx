'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { http } from '@/lib/api';
import { Sheet } from '@/components/ui/Sheet';
import { Button } from '@/components/ui/Button';
import {
  FILTER_KEYS,
  activeFilterCount,
  browseHref,
  type BrowseParams,
  type Filters,
} from '@/lib/browse-params';
import type { Taxonomy } from '@/lib/taxonomy';
import { FilterFields } from './FilterFields';

function pickFilters(params: BrowseParams): Filters {
  return Object.fromEntries(FILTER_KEYS.map((k) => [k, params[k] ?? ''])) as Filters;
}

/** From 1024 px: a left column whose changes apply straight away. */
export function FilterSidebar({ params, taxonomy }: { params: BrowseParams; taxonomy: Taxonomy }) {
  const t = useTranslations('browse');
  const router = useRouter();
  const [values, setValues] = useState<Filters>(() => pickFilters(params));
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Follow the URL when it changes from elsewhere (type tabs, chips, Back).
  const key = JSON.stringify(pickFilters(params));
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) {
    setLastKey(key);
    setValues(pickFilters(params));
  }

  const onChange = (changes: Filters) => {
    const next = { ...values, ...changes };
    setValues(next);
    clearTimeout(timer.current);
    const go = () => router.push(browseHref(params, { ...next }), { scroll: false });
    // Typing an exam subject waits for a pause; selects apply at once.
    if ('subject' in changes) timer.current = setTimeout(go, 400);
    else go();
  };

  return (
    <aside aria-label={t('filters')} className="hidden lg:block">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-ink-2">
        {t('filters')}
      </h2>
      <FilterFields
        idPrefix="side"
        values={values}
        onChange={onChange}
        taxonomy={taxonomy}
        showExam={params.type === 'EXAM_PAPER'}
      />
    </aside>
  );
}

/** Under 1024 px: a Filters button that opens a bottom sheet with a live result count. */
export function FilterSheetButton({
  params,
  taxonomy,
}: {
  params: BrowseParams;
  taxonomy: Taxonomy;
}) {
  const t = useTranslations('browse');
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Filters>(() => pickFilters(params));
  const [count, setCount] = useState<number | null>(null);
  const active = activeFilterCount(params);

  // The count updates live inside the sheet as filters change.
  useEffect(() => {
    if (!open) return;
    let alive = true;
    const t = setTimeout(() => {
      const query = { ...params, ...draft, page: undefined, view: undefined, sort: undefined };
      if (query.type !== 'EXAM_PAPER') {
        delete query.subject;
        delete query.year;
      }
      const clean = Object.fromEntries(Object.entries(query).filter(([, v]) => v));
      http
        .get('/resources', { params: { ...clean, limit: 1 } })
        .then(({ data }) => alive && setCount(data?.meta?.total ?? null))
        .catch(() => alive && setCount(null));
    }, 250);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [open, draft, params]);

  const openSheet = () => {
    setDraft(pickFilters(params));
    setCount(null);
    setOpen(true);
  };

  const apply = () => {
    setOpen(false);
    router.push(browseHref(params, { ...draft }), { scroll: false });
  };

  const clear = () => setDraft(Object.fromEntries(FILTER_KEYS.map((k) => [k, ''])) as Filters);

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        className="lg:hidden"
        aria-haspopup="dialog"
        onClick={openSheet}
        icon={<SlidersHorizontal className="size-4" aria-hidden />}
      >
        {t('filters')}
        {active > 0 && (
          <span className="ml-0.5 inline-flex size-5 items-center justify-center rounded-full bg-highlight font-mono text-micro text-[#1a2226]">
            {active}
            <span className="sr-only"> active</span>
          </span>
        )}
      </Button>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title={t('filters')}
        footer={
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={clear}>
              {t('clearAll')}
            </Button>
            <Button className="flex-1" onClick={apply}>
              <span aria-live="polite">
                {count === null
                  ? t('showResults')
                  : count === 0
                    ? t('noResults')
                    : t('showCount', { count })}
              </span>
            </Button>
          </div>
        }
      >
        <div className="p-4">
          <FilterFields
            idPrefix="sheet"
            values={draft}
            onChange={(changes) => setDraft((d) => ({ ...d, ...changes }))}
            taxonomy={taxonomy}
            showExam={params.type === 'EXAM_PAPER'}
          />
        </div>
      </Sheet>
    </>
  );
}
