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
import { EMPTY_TAXONOMY, forFilters } from '@/lib/taxonomy';
import { getTranslations } from 'next-intl/server';
import type { ResourceType } from '@/types';

type Props = { searchParams: Promise<BrowseParams> };

async function heading(type?: string) {
  const t = await getTranslations();
  if (type && type in TYPE_META) return t(`types.${type as ResourceType}.plural`);
  return t('browse.title');
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { type, category, level, curriculum, language, subject, year, page } = await searchParams;
  const filtered = Boolean(category || level || curriculum || language || subject || year || page);
  return {
    title: type ? await heading(type) : await heading(),
    description:
      'Browse free books, courses, exam papers, documents and audio shared by the OpenShelf community.',
    // Filtered combinations would be duplicate content; type pages stay indexable.
    robots: filtered ? { index: false, follow: true } : { index: true, follow: true },
  };
}

export default async function BrowsePage({ searchParams }: Props) {
  const params = await searchParams;
  const taxonomy = forFilters(await serverApi.taxonomy().catch(() => EMPTY_TAXONOMY));
  const unfiltered =
    !params.type &&
    !params.category &&
    !params.level &&
    !params.curriculum &&
    !params.language &&
    !params.page;

  return (
    <Container className="py-6 sm:py-10">
      <h1 className="mb-5 font-display text-4xl font-semibold tracking-tight">
        {await heading(params.type)}
      </h1>

      {unfiltered && <ContinueReading />}

      <TypeTabs params={params} />

      <div className="mt-2 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
        <div className="lg:pt-6">
          <FilterSidebar params={params} taxonomy={taxonomy} />
        </div>
        <section aria-label="Results">
          <Suspense
            key={JSON.stringify(params)}
            fallback={<BrowseResultsSkeleton view={resolveView(params.view)} />}
          >
            <BrowseResults params={params} taxonomy={taxonomy} />
          </Suspense>
        </section>
      </div>
    </Container>
  );
}
