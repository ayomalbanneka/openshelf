import { Suspense } from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { serverApi } from '@/lib/server-api';
import { Container } from '@/components/ui/Container';
import { HeaderSearch } from '@/components/shell/HeaderSearch';
import { TypeTabs } from '@/components/browse/TypeTabs';
import { ResourceListSkeleton, LIST_CLASSES } from '@/components/catalog/ResourceList';
import { EmptyState } from '@/components/catalog/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { SearchResultCard, type SearchHit } from '@/components/search/SearchResultCard';
import { LanguageSelect } from '@/components/search/LanguageSelect';
import { languageName, typeMeta } from '@/lib/resource-meta';
import { browseHref, type BrowseParams } from '@/lib/browse-params';

interface Props {
  searchParams: Promise<{ q?: string; type?: string; language?: string; page?: string }>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = await searchParams;
  return {
    title: q ? `“${q}”: search` : 'Search',
    robots: { index: false, follow: true },
  };
}

const href = (params: BrowseParams, changes: BrowseParams) =>
  browseHref(params, changes, '/search');

/** No results: offer to drop each filter by name, most restrictive first. */
function NoResults({ params }: { params: BrowseParams }) {
  const drops: { label: string; href: string }[] = [];
  if (params.type)
    drops.push({
      label: `Search all types, not just ${typeMeta(params.type).plural.toLowerCase()}`,
      href: href(params, { type: undefined }),
    });
  if (params.language)
    drops.push({
      label: `Search every language, not just ${languageName(params.language)}`,
      href: href(params, { language: undefined }),
    });
  return (
    <div className="mt-6 border-y border-rule py-8">
      <p className="text-lg">
        Nothing matches <span className="font-semibold">&ldquo;{params.q}&rdquo;</span>
        {drops.length > 0 ? ' with these filters.' : '.'}
      </p>
      <ul className="mt-4 flex flex-col gap-3">
        {drops.map((d) => (
          <li key={d.href}>
            <Link href={d.href} className="prose-link font-semibold">
              {d.label}
            </Link>
          </li>
        ))}
        {drops.length === 0 && (
          <li className="text-ink-2">
            Check the spelling, try fewer words, or{' '}
            <Link href="/browse" className="prose-link">
              browse by subject
            </Link>
            .
          </li>
        )}
      </ul>
    </div>
  );
}

async function SearchResults({ params }: { params: BrowseParams }) {
  const q = params.q?.trim() ?? '';
  if (q.length < 2) {
    return (
      <EmptyState className="mt-6">
        Search titles, authors and subjects across books, courses, exam papers, documents and audio.
      </EmptyState>
    );
  }

  let result: { data: SearchHit[]; meta: { total: number; pages: number; processingMs?: number } };
  try {
    result = await serverApi.resources.search({
      q,
      type: params.type,
      language: params.language,
      page: params.page || 1,
      limit: 20,
    });
  } catch {
    return (
      <EmptyState className="mt-6">
        Search isn&rsquo;t responding. Try again in a moment.
      </EmptyState>
    );
  }

  if (result.data.length === 0) return <NoResults params={params} />;

  const page = Math.max(1, Number(params.page) || 1);
  return (
    <div>
      <p className="mt-4 mb-2 font-mono text-sm text-ink-2 tabular" aria-live="polite">
        {result.meta.total.toLocaleString()} {result.meta.total === 1 ? 'result' : 'results'}
      </p>
      {/* A short crossfade signals the list changed without moving anything. */}
      <ul
        key={JSON.stringify(params)}
        className={`${LIST_CLASSES} animate-fade sm:grid-cols-1 xl:grid-cols-1`}
      >
        {result.data.map((hit) => (
          <li key={hit.id} className="border-b border-rule">
            <SearchResultCard hit={hit} />
          </li>
        ))}
      </ul>
      <Pagination
        currentPage={page}
        totalPages={result.meta.pages}
        buildUrl={(p) => href(params, { page: p > 1 ? String(p) : undefined })}
      />
    </div>
  );
}

export default async function SearchPage({ searchParams }: Props) {
  const params: BrowseParams = await searchParams;

  return (
    <Container className="py-6 sm:py-10">
      <div className="max-w-[45rem]">
        <h1 className="font-display text-4xl font-semibold tracking-tight">
          {params.q ? <>Results for &ldquo;{params.q}&rdquo;</> : 'Search'}
        </h1>

        {/* Phones and tablets: the top bar has no permanent search field. */}
        <Suspense>
          <HeaderSearch
            id="page-search"
            landmarkLabel="Refine"
            autoFocus={!params.q}
            className="mt-4 h-12 lg:hidden"
          />
        </Suspense>

        <div className="mt-5 flex flex-col gap-3">
          <TypeTabs params={params} base="/search" />
          <div className="flex justify-end">
            <LanguageSelect params={params} />
          </div>
        </div>

        <Suspense key={JSON.stringify(params)} fallback={<ResourceListSkeleton count={5} />}>
          <SearchResults params={params} />
        </Suspense>
      </div>
    </Container>
  );
}
