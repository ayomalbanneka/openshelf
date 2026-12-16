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

interface Category {
  id: string;
  name: string;
  slug: string;
}

export function resolveView(view?: string): 'list' | 'grid' | 'auto' {
  return view === 'list' || view === 'grid' ? view : 'auto';
}

function Results({ items, view }: { items: CatalogResource[]; view: 'list' | 'grid' | 'auto' }) {
  if (view !== 'auto') return <ResourceList resources={items} view={view} />;
  // No choice made yet: a list on phones (easier to scan at 360 px), a grid from 640 px.
  return (
    <>
      <ResourceList resources={items} view="list" className="sm:hidden" />
      <ResourceList resources={items} view="grid" className="max-sm:hidden" />
    </>
  );
}

export function BrowseResultsSkeleton({ view }: { view: 'list' | 'grid' | 'auto' }) {
  return (
    <div className="mt-4">
      <div className="mb-4 h-11 w-full rounded-[2px] bg-sunken animate-pulse" />
      {view === 'auto' ? (
        <>
          <div className="sm:hidden">
            <ResourceListSkeleton />
          </div>
          <div className="max-sm:hidden">
            <ResourceListSkeleton view="grid" count={10} />
          </div>
        </>
      ) : (
        <ResourceListSkeleton view={view} count={view === 'grid' ? 10 : 8} />
      )}
    </div>
  );
}

export async function BrowseResults({
  params,
  categories,
}: {
  params: BrowseParams;
  categories: Category[];
}) {
  const view = resolveView(params.view);
  const page = Math.max(1, Number(params.page) || 1);

  let result: { data: CatalogResource[]; meta: { total: number; page: number; pages: number } };
  try {
    result = await serverApi.resources.list({
      type: params.type,
      category: params.category,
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
        action={<ButtonLink href={browseHref(params)}>Try again</ButtonLink>}
      >
        The library didn&rsquo;t respond. Check your connection and try again.
      </EmptyState>
    );
  }

  const chips = FILTER_KEYS.filter(
    (k) => params[k] && (params.type === 'EXAM_PAPER' || (k !== 'subject' && k !== 'year'))
  ).map((k) => {
    const v = params[k]!;
    const label =
      k === 'language'
        ? languageName(v)
        : k === 'category'
          ? (categories.find((c) => c.slug === v)?.name ?? v)
          : k === 'year'
            ? v
            : `“${v}”`;
    return { key: k, label };
  });

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-rule pb-3">
        <p className="mr-auto font-mono text-sm text-ink-2 tabular" aria-live="polite">
          {result.meta.total.toLocaleString()} {result.meta.total === 1 ? 'resource' : 'resources'}
        </p>
        <FilterSheetButton params={params} categories={categories} />
        <SortSelect params={params} />
        <ViewToggle params={params} view={view} />
      </div>

      {chips.length > 0 && (
        <ul aria-label="Active filters" className="mt-3 flex flex-wrap gap-2">
          {chips.map((c) => (
            <li key={c.key}>
              <Link
                href={browseHref(params, { [c.key]: undefined })}
                scroll={false}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-ink bg-surface pl-3 pr-2 text-sm"
              >
                {c.label}
                <X className="size-4" aria-hidden />
                <span className="sr-only">, remove filter</span>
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
                  Clear filters
                </ButtonLink>
              ) : undefined
            }
          >
            Nothing here matches. Try a different subject area or language.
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
