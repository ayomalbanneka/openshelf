import Link from 'next/link';
import { X } from 'lucide-react';
import { serverApi } from '@/lib/server-api';
import { ResourceList, ResourceListSkeleton } from '@/components/catalog/ResourceList';
import { EmptyState } from '@/components/catalog/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { ButtonLink } from '@/components/ui/Button';
import { languageName } from '@/lib/resource-meta';
import { FILTER_KEYS, browseHref, type BrowseParams } from '@/lib/browse-params';
import type { CatalogResource } from '@/components/catalog/types';
import { SortSelect, ViewToggle } from './Toolbar';
import { FilterSheetButton } from './BrowseFilters';
import { categoryTrail, levelName, localName, type Locale, type Taxonomy } from '@/lib/taxonomy';
import { getLocale, getTranslations } from 'next-intl/server';

export function resolveView(view?: string): 'list' | 'grid' | 'auto' {
  return view === 'list' || view === 'grid' ? view : 'auto';
}

function Results({ items, view }: { items: CatalogResource[]; view: 'list' | 'grid' | 'auto' }) {
  // auto (no choice made yet): a list on phones, easier to scan at 360 px, and a grid from 640 px.
  return <ResourceList resources={items} view={view} headingLevel={2} />;
}

export function BrowseResultsSkeleton({ view }: { view: 'list' | 'grid' | 'auto' }) {
  return (
    <div className="mt-4">
      <div className="mb-4 h-11 w-full rounded-[2px] bg-sunken animate-pulse" />
      <ResourceListSkeleton view={view} count={view === 'list' ? 8 : 10} />
    </div>
  );
}

export async function BrowseResults({
  params,
  taxonomy,
}: {
  params: BrowseParams;
  taxonomy: Taxonomy;
}) {
  const t = await getTranslations('browse');
  const locale = (await getLocale()) as Locale;
  const view = resolveView(params.view);
  const page = Math.max(1, Number(params.page) || 1);

  let result: { data: CatalogResource[]; meta: { total: number; page: number; pages: number } };
  try {
    result = await serverApi.resources.list({
      type: params.type,
      category: params.category,
      level: params.level,
      curriculum: params.curriculum,
      language: params.language,
      subject: params.type === 'EXAM_PAPER' ? params.subject : undefined,
      year: params.type === 'EXAM_PAPER' ? params.year : undefined,
      sort: params.sort,
      page,
      limit: 24,
    });
  } catch {
    return (
      <EmptyState
        className="mt-6"
        action={<ButtonLink href={browseHref(params)}>{t('tryAgain')}</ButtonLink>}
      >
        {t('noResponse')}
      </EmptyState>
    );
  }

  // Short names ("A/L") read best in English; translated names are short already.
  const curriculumLabel = (slug: string) => {
    const c = taxonomy.curricula.find((x) => x.slug === slug);
    if (!c) return slug;
    return locale === 'en' ? c.shortName : localName(c, locale);
  };

  const chips = FILTER_KEYS.filter(
    (k) => params[k] && (params.type === 'EXAM_PAPER' || (k !== 'subject' && k !== 'year'))
  ).map((k) => {
    const v = params[k]!;
    const label =
      k === 'language'
        ? languageName(v)
        : k === 'category'
          ? (categoryTrail(taxonomy.categories, { slug: v }, locale).at(-1) ?? v)
          : k === 'level'
            ? levelName(v, locale) || v
            : k === 'curriculum'
              ? curriculumLabel(v)
              : k === 'year'
                ? v
                : `“${v}”`;
    return { key: k, label };
  });

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-rule pb-3">
        <p className="mr-auto font-mono text-sm text-ink-2 tabular" aria-live="polite">
          {t('count', { count: result.meta.total })}
        </p>
        <FilterSheetButton params={params} taxonomy={taxonomy} />
        <SortSelect params={params} />
        <ViewToggle params={params} view={view} />
      </div>

      {chips.length > 0 && (
        <ul aria-label={t('activeFilters')} className="mt-3 flex flex-wrap gap-2">
          {chips.map((c) => (
            <li key={c.key}>
              <Link
                href={browseHref(params, { [c.key]: undefined })}
                scroll={false}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-ink bg-surface pl-3 pr-2 text-sm"
              >
                {c.label}
                <X className="size-4" aria-hidden />
                <span className="sr-only">, {t('removeFilter')}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-2">
        {result.data.length === 0 ? (
          <EmptyState
            className="mt-6"
            action={
              chips.length > 0 ? (
                <ButtonLink
                  href={browseHref({ type: params.type, view: params.view })}
                  variant="secondary"
                >
                  {t('clearFilters')}
                </ButtonLink>
              ) : undefined
            }
          >
            {t('nothingMatches')}
          </EmptyState>
        ) : (
          <Results items={result.data} view={view} />
        )}
      </div>

      <Pagination
        currentPage={result.meta.page}
        totalPages={result.meta.pages}
        buildUrl={(p) => browseHref(params, { page: p > 1 ? String(p) : undefined })}
        className="mt-6"
      />
    </div>
  );
}
