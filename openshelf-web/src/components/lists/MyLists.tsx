'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Lock, Plus } from 'lucide-react';
import { api } from '@/lib/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Sheet } from '@/components/ui/Sheet';
import { Field, Input, Textarea, Checkbox } from '@/components/ui/Field';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/catalog/EmptyState';

interface ReadingList {
  id: string;
  title: string;
  description?: string;
  isPublic: boolean;
  updatedAt: string;
  _count: { items: number };
}

const LIMIT = 10;

function CreateListSheet({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [titleError, setTitleError] = useState('');

  const close = () => {
    setTitle('');
    setDescription('');
    setIsPublic(true);
    setError('');
    setTitleError('');
    onClose();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setTitleError('Give the list a name.');
      document.getElementById('list-title')?.focus();
      return;
    }
    setBusy(true);
    setError('');
    try {
      await api.lists.create({ title: title.trim(), description: description.trim(), isPublic });
      onCreated();
      close();
    } catch {
      setError("Couldn't create the list. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet
      open={open}
      onClose={close}
      title="New list"
      placement="center"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" form="create-list" disabled={busy}>
            {busy ? 'Creating…' : 'Create list'}
          </Button>
        </div>
      }
    >
      <form id="create-list" noValidate onSubmit={submit} className="flex flex-col gap-4">
        {error && <Alert tone="error">{error}</Alert>}
        <Field label="Name" id="list-title" error={titleError}>
          <Input
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (titleError) setTitleError('');
            }}
            maxLength={120}
            autoComplete="off"
          />
        </Field>
        <Field label="Description" id="list-desc" optional>
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
        </Field>
        <Checkbox
          id="list-public"
          checked={isPublic}
          onChange={(e) => setIsPublic(e.target.checked)}
          label="Public"
          description="Anyone with the link can see it. Turn off to keep it to yourself."
        />
      </form>
    </Sheet>
  );
}

export function MyLists() {
  const [lists, setLists] = useState<ReadingList[] | null>(null);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [creating, setCreating] = useState(false);
  const [confirming, setConfirming] = useState<string | null>(null);

  const load = useCallback((p: number) => {
    api.lists
      .getMine(p, LIMIT)
      .then((r) => {
        setLists(r.data);
        setTotal(r.meta.total);
        setPages(r.meta.pages);
        setError('');
      })
      .catch(() => setError("Couldn't load your lists."));
  }, []);

  useEffect(() => load(page), [load, page]);

  const remove = async (list: ReadingList) => {
    try {
      await api.lists.remove(list.id);
      setConfirming(null);
      setStatus(`Deleted “${list.title}”.`);
      const next = Math.min(page, Math.ceil((total - 1) / LIMIT)) || 1;
      if (next === page) load(page);
      else setPage(next);
    } catch {
      setError(`Couldn't delete “${list.title}”. Try again.`);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Library"
        title="Reading lists"
        description="Group resources for a course, an exam or a holiday. Public lists can be shared by link."
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus className="size-4" aria-hidden />
            New list
          </Button>
        }
      />

      <p role="status" className="sr-only">
        {status}
      </p>
      {error && (
        <Alert tone="error" className="mb-6">
          {error}
        </Alert>
      )}

      {lists === null ? (
        !error && (
          <div aria-busy="true" className="flex flex-col">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="h-[4.5rem] animate-pulse border-b border-rule bg-sunken/50" />
            ))}
          </div>
        )
      ) : lists.length === 0 ? (
        <EmptyState action={<Button onClick={() => setCreating(true)}>Create a list</Button>}>
          You don&apos;t have any lists yet.
        </EmptyState>
      ) : (
        <>
          <p className="mb-2 font-mono text-xs uppercase text-ink-2 tabular">
            {total} {total === 1 ? 'list' : 'lists'}
          </p>
          <ul className="border-t border-rule">
            {lists.map((list) => (
              <li
                key={list.id}
                className="relative flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-rule py-3 hover:bg-sunken/50"
              >
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/lists/${list.id}`}
                    className="stretched-link font-display text-lg font-semibold hover:underline"
                  >
                    {list.title}
                  </Link>
                  {list.description && (
                    <p className="truncate text-sm text-ink-2">{list.description}</p>
                  )}
                  <p className="mt-0.5 text-xs text-ink-2">
                    {!list.isPublic && (
                      <>
                        <Lock className="mr-1 inline size-3.5 align-[-2px]" aria-hidden />
                        {'Private · '}
                      </>
                    )}
                    <span className="tabular">
                      {list._count.items} {list._count.items === 1 ? 'item' : 'items'}
                    </span>
                    {' · Updated '}
                    {new Date(list.updatedAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                {/* Above the stretched link so it stays clickable. */}
                <div className="relative z-10 flex items-center gap-2">
                  {confirming === list.id ? (
                    <>
                      <span className="text-sm text-ink-2">Delete this list?</span>
                      <Button size="sm" variant="danger" onClick={() => remove(list)}>
                        Delete
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setConfirming(null)}>
                        Keep
                      </Button>
                    </>
                  ) : (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setConfirming(list.id)}
                      aria-label={`Delete ${list.title}`}
                    >
                      Delete
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          {pages > 1 && (
            <Pagination
              currentPage={page}
              totalPages={pages}
              onPageChange={setPage}
              className="mt-6"
            />
          )}
        </>
      )}

      <CreateListSheet
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={() => {
          setStatus('List created.');
          if (page === 1) load(1);
          else setPage(1);
        }}
      />
    </>
  );
}
