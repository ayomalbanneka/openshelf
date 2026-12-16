'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { toast } from '@/lib/toast';
import { Sheet } from '@/components/ui/Sheet';

interface ListSummary {
  id: string;
  title: string;
  _count?: { items: number };
}

export function AddToListSheet({
  resourceId,
  open,
  onClose,
}: {
  resourceId: string;
  open: boolean;
  onClose: () => void;
}) {
  const [lists, setLists] = useState<ListSummary[] | null>(null);
  const [added, setAdded] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || lists) return;
    let active = true;
    api.lists
      .getMine(1, 50)
      .then((res: { data?: ListSummary[] } | ListSummary[]) => {
        if (active) setLists(Array.isArray(res) ? res : (res.data ?? []));
      })
      .catch(() => active && setLists([]));
    return () => {
      active = false;
    };
  }, [open, lists]);

  const add = async (list: ListSummary) => {
    setBusy(list.id);
    setError(null);
    try {
      await api.lists.addItem(list.id, resourceId);
      setAdded((prev) => new Set(prev).add(list.id));
      toast.success(`Added to ${list.title}`);
    } catch (err: unknown) {
      setError(getErrorMessage(err, `Couldn’t add it to ${list.title}. Try again.`));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Sheet open={open} onClose={onClose} title="Add to a list" placement="center">
      {lists === null ? (
        <p className="p-4 text-sm text-ink-2">Loading your lists…</p>
      ) : lists.length === 0 ? (
        <div className="flex flex-col gap-3 p-4">
          <p>You don&rsquo;t have any lists yet.</p>
          <Link href="/lists" className="prose-link font-semibold" onClick={onClose}>
            Create a list
          </Link>
        </div>
      ) : (
        <>
          {error && (
            <p role="alert" className="mx-4 mt-3 text-sm text-error">
              {error}
            </p>
          )}
          <ul className="py-1">
            {lists.map((list) => {
              const isAdded = added.has(list.id);
              return (
                <li key={list.id}>
                  <button
                    type="button"
                    disabled={busy === list.id || isAdded}
                    onClick={() => add(list)}
                    className="flex w-full min-h-12 items-center gap-3 px-4 text-left text-base hover:bg-sunken disabled:opacity-70"
                  >
                    {isAdded ? (
                      <Check className="size-5 text-success" aria-hidden />
                    ) : (
                      <Plus className="size-5 text-ink-2" aria-hidden />
                    )}
                    <span className="flex-1">{list.title}</span>
                    {isAdded && <span className="text-sm text-success">Added</span>}
                  </button>
                </li>
              );
            })}
            <li className="border-t border-rule px-4 py-3">
              <Link href="/lists" className="prose-link text-sm font-semibold" onClick={onClose}>
                Manage lists
              </Link>
            </li>
          </ul>
        </>
      )}
    </Sheet>
  );
}
