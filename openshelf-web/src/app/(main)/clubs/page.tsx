import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { serverApi } from '@/lib/server-api';
import { Container } from '@/components/ui/Container';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/catalog/EmptyState';
import { ClubRow, type ClubSummary } from '@/components/clubs/ClubCard';
import { CreateClubButton } from '@/components/clubs/CreateClubButton';
import { ClubSearch } from '@/components/clubs/ClubSearch';

export const metadata: Metadata = {
  title: 'Reading clubs',
  description: 'Small groups reading the same thing and talking it through.',
};

const LIMIT = 20;

type Search = { page?: string; search?: string };

function urlFor(search: string | undefined, page: number) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (page > 1) params.set('page', String(page));
  const qs = params.toString();
  return qs ? `/clubs?${qs}` : '/clubs';
}

async function ClubsList({ page, search }: { page: number; search?: string }) {
  let result;
  try {
    result = await serverApi.clubs.list({ page, limit: LIMIT, search });
  } catch {
    return <Alert tone="error">Couldn&apos;t load clubs. Refresh to try again.</Alert>;
  }
  const total: number = result.meta.total ?? 0;
  const pages: number = result.meta.pages ?? Math.ceil(total / LIMIT);

  if (pages > 0 && page > pages) redirect(urlFor(search, pages));

  if (result.data.length === 0) {
    return search ? (
      <EmptyState>No clubs match “{search}”.</EmptyState>
    ) : (
      <EmptyState action={<CreateClubButton />}>No clubs yet. Start the first one.</EmptyState>
    );
  }

  return (
    <>
      <p className="mb-2 font-mono text-xs uppercase text-ink-2 tabular" role="status">
        {total.toLocaleString()} {total === 1 ? 'club' : 'clubs'}
        {search && ` matching “${search}”`}
      </p>
      <ul className="border-t border-rule">
        {result.data.map((club: ClubSummary) => (
          <ClubRow key={club.id} club={club} />
        ))}
      </ul>
      {pages > 1 && (
        <Pagination
          className="mt-6"
          currentPage={page}
          totalPages={pages}
          buildUrl={(p) => urlFor(search, p)}
        />
      )}
    </>
  );
}

function ClubsSkeleton() {
  return (
    <div aria-busy="true" className="border-t border-rule">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="h-24 animate-pulse border-b border-rule bg-sunken/50" />
      ))}
    </div>
  );
}

export default async function ClubsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const { page: raw, search } = await searchParams;
  const page = Math.max(1, Number(raw) || 1);

  return (
    <Container size="reading" className="py-8 sm:py-12">
      <PageHeader
        title="Reading clubs"
        description="Small groups reading the same thing and talking it through."
        actions={<CreateClubButton />}
      />
      <div className="mb-6">
        <ClubSearch defaultValue={search} />
      </div>
      <Suspense key={`${search}-${page}`} fallback={<ClubsSkeleton />}>
        <ClubsList page={page} search={search} />
      </Suspense>
    </Container>
  );
}
