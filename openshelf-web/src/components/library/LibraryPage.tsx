'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ChevronRight, Lock } from 'lucide-react';
import { http, api } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { useHydrated } from '@/hooks/useHydrated';
import { Container } from '@/components/ui/Container';
import { Button, ButtonLink } from '@/components/ui/Button';
import { ResourceList, ResourceListSkeleton } from '@/components/catalog/ResourceList';
import { EmptyState } from '@/components/catalog/EmptyState';
import { ContinueReadingList, useContinueReading } from '@/components/resource/ContinueReading';
import type { CatalogResource } from '@/components/catalog/types';

interface ListSummary {
  id: string;
  title: string;
  description?: string;
  isPublic: boolean;
  _count: { items: number };
}

const PAGE = 12;

function SectionHeading({
  id,
  children,
  action,
}: {
  id: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-4">
      <h2 id={id} className="font-display text-2xl font-semibold">
        {children}
      </h2>
      {action}
    </div>
  );
}

function Saved() {
  const [items, setItems] = useState<CatalogResource[] | null>(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    http
      .get('/users/me/bookmarks', { params: { page: 1, limit: PAGE } })
      .then(({ data }) => {
        setItems(data.data);
        setPages(data.meta.pages);
      })
      .catch(() => setItems([]));
  }, []);

  const more = async () => {
    setLoadingMore(true);
    try {
      const { data } = await http.get('/users/me/bookmarks', {
        params: { page: page + 1, limit: PAGE },
      });
      setItems((prev) => [...(prev ?? []), ...data.data]);
      setPage(page + 1);
      setPages(data.meta.pages);
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <section aria-labelledby="saved-heading" className="mt-12">
      <SectionHeading id="saved-heading">Saved</SectionHeading>
      {items === null ? (
        <ResourceListSkeleton count={4} />
      ) : items.length === 0 ? (
        <EmptyState action={<ButtonLink href="/browse">Browse the library</ButtonLink>}>
          Things you save show up here.
        </EmptyState>
      ) : (
        <>
          <ResourceList resources={items} />
          {page < pages && (
            <Button variant="secondary" className="mt-6" onClick={more} disabled={loadingMore}>
              {loadingMore ? 'Loading…' : 'Show more saved'}
            </Button>
          )}
        </>
      )}
    </section>
  );
}

function Lists() {
  const [lists, setLists] = useState<ListSummary[] | null>(null);

  useEffect(() => {
    api.lists
      .getMine(1, 20)
      .then((data: { data: ListSummary[] }) => setLists(data.data ?? []))
      .catch(() => setLists([]));
  }, []);

  return (
    <section aria-labelledby="lists-heading" className="mt-12">
      <SectionHeading
        id="lists-heading"
        action={
          <Link href="/lists" className="prose-link text-sm font-semibold">
            Manage lists
          </Link>
        }
      >
        Your lists
      </SectionHeading>
      {lists === null ? (
        <div className="h-24 animate-pulse rounded-control bg-sunken" />
      ) : lists.length === 0 ? (
        <EmptyState
          action={
            <ButtonLink href="/lists" variant="secondary">
              Start a list
            </ButtonLink>
          }
        >
          Lists group resources for a subject or an exam. Share them, or keep them private.
        </EmptyState>
      ) : (
        <ul className="grid grid-cols-1 gap-x-8 border-t border-rule sm:grid-cols-2">
          {lists.map((list) => (
            <li key={list.id} className="border-b border-rule">
              <Link
                href={`/lists/${list.id}`}
                prefetch={false}
                className="group flex min-h-16 items-center gap-3 py-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg font-semibold leading-snug group-hover:underline underline-offset-3 decoration-1">
                    {list.title}
                  </p>
                  <p className="flex items-center gap-2 font-mono text-xs text-ink-2 tabular">
                    {list._count.items} {list._count.items === 1 ? 'item' : 'items'}
                    {!list.isPublic && (
                      <span className="inline-flex items-center gap-1">
                        · <Lock className="size-3" aria-hidden /> Private
                      </span>
                    )}
                  </p>
                </div>
                <ChevronRight className="size-5 text-ink-2" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Continue() {
  const items = useContinueReading();
  return (
    <section aria-labelledby="continue-heading">
      <SectionHeading id="continue-heading">Continue reading</SectionHeading>
      {items === null ? (
        <ResourceListSkeleton count={2} />
      ) : items.length === 0 ? (
        <EmptyState>
          Anything you start reading or listening to will wait for you here, at the page you left.
        </EmptyState>
      ) : (
        <ContinueReadingList items={items} />
      )}
    </section>
  );
}

export function LibraryPage() {
  const user = useAuthStore((s) => s.user);
  const hydrated = useHydrated();

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="font-display text-4xl font-semibold tracking-tight mb-8">Your library</h1>
      {!hydrated ? (
        <ResourceListSkeleton count={3} />
      ) : !user ? (
        <EmptyState
          action={
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/register">Join free</ButtonLink>
              <ButtonLink href="/login?next=/library" variant="secondary">
                Sign in
              </ButtonLink>
            </div>
          }
        >
          Sign in to keep your place in what you&rsquo;re reading, and to save resources and lists.
        </EmptyState>
      ) : (
        <>
          <Continue />
          <Saved />
          <Lists />
        </>
      )}
    </Container>
  );
}
