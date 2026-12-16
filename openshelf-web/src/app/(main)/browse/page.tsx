import { Suspense } from 'react';
import type { Metadata } from 'next';
import { serverApi } from '@/lib/server-api';
import { Container } from '@/components/ui/Container';
import { ContinueReading } from '@/components/resource/ContinueReading';
import { TypeTabs } from '@/components/browse/TypeTabs';
import { FilterSidebar } from '@/components/browse/BrowseFilters';
import {
  BrowseResults,
  BrowseResultsSkeleton,
  resolveView,
} from '@/components/browse/BrowseResults';
import { TYPE_META } from '@/lib/resource-meta';
import type { BrowseParams } from '@/lib/browse-params';
import type { ResourceType } from '@/types';

type Props = { searchParams: Promise<BrowseParams> };

function heading(type?: string) {
  if (type && type in TYPE_META) return TYPE_META[type as ResourceType].plural;
  return 'Browse the library';
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { type, category, language, subject, year, page } = await searchParams;
  const filtered = Boolean(category || language || subject || year || page);
  return {
    title: type ? `${heading(type)}` : 'Browse resources',
    description:
      'Browse free books, courses, exam papers, documents and audio shared by the OpenShelf community.',
    // Filtered combinations would be duplicate content; type pages stay indexable.
    robots: filtered ? { index: false, follow: true } : { index: true, follow: true },
  };
}

export default async function BrowsePage({ searchParams }: Props) {
  const params = await searchParams;
  const categoriesResult = await serverApi.categories.list().catch(() => []);
  const categories = Array.isArray(categoriesResult) ? categoriesResult : [];
  const unfiltered = !params.type && !params.category && !params.language && !params.page;

  return (
    <Container className="py-6 sm:py-10">
      <h1 className="mb-5 font-display text-4xl font-semibold tracking-tight">
        {heading(params.type)}
      </h1>

      {unfiltered && <ContinueReading />}

      <TypeTabs params={params} />

      <div className="mt-2 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
        <div className="lg:pt-6">
          <FilterSidebar params={params} categories={categories} />
        </div>
        <section aria-label="Results">
          <Suspense
            key={JSON.stringify(params)}
            fallback={<BrowseResultsSkeleton view={resolveView(params.view)} />}
          >
            <BrowseResults params={params} categories={categories} />
          </Suspense>
        </section>
      </div>
    </Container>
  );
}
