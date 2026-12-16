'use client';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { http } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Field';

/*
 * Shared pieces for staff list pages: a paged fetch, a debounced search box,
 * an inline confirm for destructive actions, and a status line that screen
 * readers announce. Pages only describe their columns.
 */

export interface Paged<T> {
  items: T[] | null;
  total: number;
  pages: number;
  page: number;
  setPage: (p: number) => void;
  error: string;
  reload: () => void;
  /** Optimistic edits after an action succeeds. */
  mutate: (fn: (items: T[]) => T[], totalDelta?: number) => void;
}

/** Fetches `endpoint` with `params` and page/limit. Accepts {data, meta} or a bare array. */
export function usePaged<T>(
  endpoint: string,
  params: Record<string, string | undefined>,
  limit = 20
): Paged<T> {
  const [items, setItems] = useState<T[] | null>(null);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');
  const key = JSON.stringify(params);
  // A new filter starts again from page 1 (reset during render, not in an effect).
  const [lastKey, setLastKey] = useState(key);
  if (lastKey !== key) {
    setLastKey(key);
    setPage(1);
  }

  const load = useCallback(
    (p: number) => {
      const qs = new URLSearchParams({ page: String(p), limit: String(limit) });
      Object.entries(JSON.parse(key) as Record<string, string | undefined>).forEach(
        ([k, v]) => v && qs.set(k, v)
      );
      http
        .get(`${endpoint}?${qs}`)
        .then(({ data }) => {
          const list: T[] = Array.isArray(data) ? data : (data.data ?? []);
          setItems(list);
          setTotal(Array.isArray(data) ? list.length : (data.meta?.total ?? list.length));
          setPages(Array.isArray(data) ? 1 : (data.meta?.pages ?? 1) || 1);
          setError('');
        })
        .catch((err) => setError(getErrorMessage(err, "Couldn't load this list.")));
    },
    [endpoint, key, limit]
  );

  useEffect(() => load(page), [load, page]);

  return {
    items,
    total,
    pages,
    page,
    setPage,
    error,
    reload: () => load(page),
    mutate: (fn, delta = 0) => {
      setItems((prev) => (prev ? fn(prev) : prev));
      setTotal((t) => Math.max(0, t + delta));
    },
  };
}

/** Value that follows `value` after `ms` of quiet. */
export function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export function SearchBox({
  id,
  label,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <form role="search" onSubmit={(e) => e.preventDefault()} className="w-full sm:w-64">
      <Field label={label} id={id} hideLabel>
        <Input
          type="search"
          value={value}
          placeholder={placeholder ?? 'Search'}
          onChange={(e) => onChange(e.target.value)}
        />
      </Field>
    </form>
  );
}

/**
 * A button that asks once, inline, before doing something it can't undo.
 * Replaces window.confirm, which some browsers suppress and which reads badly.
 */
export function ConfirmAction({
  label,
  question,
  confirmLabel,
  onConfirm,
  name,
  variant = 'ghost',
}: {
  label: string;
  question: string;
  confirmLabel?: string;
  onConfirm: () => Promise<unknown> | void;
  /** What the action applies to, for the accessible name. */
  name?: string;
  variant?: 'ghost' | 'secondary' | 'danger';
}) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!asking) {
    return (
      <Button
        size="sm"
        variant={variant}
        onClick={() => setAsking(true)}
        aria-label={name ? `${label} ${name}` : undefined}
      >
        {label}
      </Button>
    );
  }
  return (
    <span className="inline-flex flex-wrap items-center justify-end gap-1.5">
      <span className="text-xs text-ink-2">{question}</span>
      <Button
        size="sm"
        variant="danger"
        disabled={busy}
        autoFocus
        onClick={async () => {
          setBusy(true);
          try {
            await onConfirm();
          } finally {
            setBusy(false);
            setAsking(false);
          }
        }}
      >
        {confirmLabel ?? label}
      </Button>
      <Button size="sm" variant="ghost" onClick={() => setAsking(false)}>
        Cancel
      </Button>
    </span>
  );
}

/** A visible note that is also announced. */
export function StatusLine({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="mb-3 min-h-5 text-sm text-ink-2">
      {children}
    </p>
  );
}

export function Toolbar({ children }: { children: ReactNode }) {
  return <div className="mb-4 flex flex-wrap items-end gap-2">{children}</div>;
}

export const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
