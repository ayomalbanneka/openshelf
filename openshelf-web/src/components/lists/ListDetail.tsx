'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { ResourceRow } from '@/components/catalog/ResourceRow';
import { LIST_CLASSES } from '@/components/catalog/ResourceList';
import { EmptyState } from '@/components/catalog/EmptyState';
import { Container } from '@/components/ui/Container';
import { PageHeader } from '@/components/ui/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { ButtonLink } from '@/components/ui/Button';
import type { Resource } from '@/types';

interface ListItem {
  id: string;
  note?: string;
  sortOrder: number;
  resource: {
    id: string;
    title: string;
    slug: string;
    type: string;
    thumbnailUrl?: string;
    author?: string;
    language: string;
    _count: { reviews: number };
  };
}

interface ReadingList {
  id: string;
  title: string;
  description?: string;
  isPublic: boolean;
  userId: string;
  user: { id: string; name: string };
  items: ListItem[];
  _count: { items: number };
}

type LoadState = 'loading' | 'ready' | 'forbidden' | 'missing';

export function ListDetail({ listId }: { listId: string }) {
  const { user } = useAuthStore();
  const [list, setList] = useState<ReadingList | null>(null);
  const [state, setState] = useState<LoadState>('loading');
  const [removeError, setRemoveError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);

  useEffect(() => {
    api.lists
      .getOne(listId)
      .then((data: ReadingList) => {
        setList(data);
        setState('ready');
      })
      .catch((err) => setState(err?.response?.status === 403 ? 'forbidden' : 'missing'));
  }, [listId]);

  const removeItem = (item: ListItem) => {
    if (!list) return;
    setRemoving(item.id);
    setRemoveError(null);
    api.lists
      .removeItem(list.id, item.id)
      .then(() =>
        setList((prev) =>
          prev
            ? {
                ...prev,
                items: prev.items.filter((i) => i.id !== item.id),
                _count: { items: prev._count.items - 1 },
              }
            : prev
        )
      )
      .catch(() => setRemoveError(`Couldn't remove "${item.resource.title}". Try again.`))
      .finally(() => setRemoving(null));
  };

  if (state === 'loading') {
    return (
      <Container size="reading" className="py-8" aria-busy="true">
        <span className="sr-only">Loading list</span>
        <div className="mb-3 h-9 w-2/3 animate-pulse rounded-[2px] bg-sunken" />
        <div className="mb-8 h-4 w-1/3 animate-pulse rounded-[2px] bg-sunken" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-4 border-b border-rule py-4">
            <div className="h-24 w-16 shrink-0 animate-pulse rounded-cover bg-sunken" />
            <div className="flex flex-1 flex-col gap-2">
              <div className="h-4 w-3/4 animate-pulse rounded-[2px] bg-sunken" />
              <div className="h-3 w-1/2 animate-pulse rounded-[2px] bg-sunken" />
            </div>
          </div>
        ))}
      </Container>
    );
  }

  if (state === 'forbidden') {
    return (
      <Container size="reading" className="py-8">
        <PageHeader title="This list is private" />
        <EmptyState
          action={
            user ? (
              <ButtonLink href="/lists" variant="secondary">
                Go to your lists
              </ButtonLink>
            ) : (
              <ButtonLink
                href={`/login?next=${encodeURIComponent(`/lists/${listId}`)}`}
                variant="secondary"
              >
                Sign in
              </ButtonLink>
            )
          }
        >
          Only the person who made it can see what&apos;s on it. If it&apos;s yours, sign in with
          that account.
        </EmptyState>
      </Container>
    );
  }

  if (state === 'missing' || !list) return notFound();

  const isOwner = user?.id === list.userId;
  const count = list._count.items;

  return (
    <Container size="reading" className="py-8">
      <PageHeader
        eyebrow={list.isPublic ? 'Reading list' : 'Private reading list'}
        title={list.title}
        description={
          <>
            {list.description && <span className="mb-2 block">{list.description}</span>}
            <span className="text-sm">
              <span className="tabular">{count}</span> {count === 1 ? 'item' : 'items'}, made by{' '}
              <Link href={`/user/${list.user.id}`} className="prose-link">
                {isOwner ? 'you' : list.user.name}
              </Link>
            </span>
          </>
        }
        actions={
          isOwner ? (
            <ButtonLink href="/lists" variant="secondary" size="sm">
              All my lists
            </ButtonLink>
          ) : undefined
        }
      />

      {removeError && (
        <Alert tone="error" className="mb-4">
          {removeError}
        </Alert>
      )}

      {list.items.length === 0 ? (
        <EmptyState
          action={
            isOwner ? (
              <ButtonLink href="/browse" variant="secondary">
                Browse the library
              </ButtonLink>
            ) : undefined
          }
        >
          {isOwner
            ? 'Nothing here yet. Open any book or paper and choose "Add to a list".'
            : 'Nothing on this list yet.'}
        </EmptyState>
      ) : (
        <>
          <h2 className="sr-only">On this list</h2>
          <ul className={LIST_CLASSES}>
            {list.items.map((item) => (
              <li key={item.id} className="border-b border-rule">
                <ResourceRow resource={item.resource as unknown as Resource}>
                  {item.note && <p className="mt-1 text-sm italic text-ink-2">{item.note}</p>}
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => removeItem(item)}
                      disabled={removing === item.id}
                      className="relative z-10 mt-1 self-start py-2 text-xs font-semibold text-ink-2 underline underline-offset-3 hover:text-error disabled:opacity-50"
                    >
                      {removing === item.id ? 'Removing…' : 'Remove from list'}
                      <span className="sr-only">: {item.resource.title}</span>
                    </button>
                  )}
                </ResourceRow>
              </li>
            ))}
          </ul>
        </>
      )}
    </Container>
  );
}
