'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { http } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { cn } from '@/lib/utils';
import { PageHeader } from '@/components/ui/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/Field';
import { Sheet } from '@/components/ui/Sheet';
import { Pagination } from '@/components/ui/Pagination';
import { StatusPill, type StatusTone } from '@/components/ui/StatusPill';
import { Table, THead, Th, Tr, Td, TableMessage } from '@/components/ui/Table';
import { TypeLabel } from '@/components/catalog/TypeLabel';

interface Pending {
  id: string;
  title: string;
  slug: string;
  type: string;
  description?: string | null;
  language?: string;
  author?: string | null;
  fileUrl?: string;
  fileSize?: number | null;
  mimeType?: string | null;
  pageCount?: number | null;
  scanStatus?: 'PENDING' | 'CLEAN' | 'INFECTED' | 'ERROR';
  thumbnailUrl?: string | null;
  createdAt: string;
  uploadedBy: { id: string; name: string; email: string };
  category: { id: string; name: string };
  tags?: { tag: { id: string; name: string } }[];
}

const LIMIT = 20;

const SCAN: Record<string, { tone: StatusTone; label: string }> = {
  CLEAN: { tone: 'success', label: 'Scan clean' },
  PENDING: { tone: 'info', label: 'Scanning' },
  INFECTED: { tone: 'error', label: 'Infected' },
  ERROR: { tone: 'warning', label: 'Scan failed' },
};

const size = (b?: number | null) =>
  !b
    ? null
    : b < 1048576
      ? `${Math.max(1, Math.round(b / 1024))} KB`
      : `${(b / 1048576).toFixed(1)} MB`;

const ago = (iso: string) => {
  const h = Math.floor((Date.now() - new Date(iso).getTime()) / 3.6e6);
  if (h < 1) return 'just now';
  if (h < 24) return `${h} h ago`;
  return `${Math.floor(h / 24)} d ago`;
};

function Preview({
  r,
  busy,
  rejecting,
  setRejecting,
  onApprove,
  onReject,
}: {
  r: Pending;
  busy: boolean;
  rejecting: boolean;
  setRejecting: (v: boolean) => void;
  onApprove: () => void;
  onReject: (reason: string) => void;
}) {
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const scan = SCAN[r.scanStatus ?? 'PENDING'];

  useEffect(() => {
    if (rejecting) requestAnimationFrame(() => document.getElementById('reject-reason')?.focus());
  }, [rejecting]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <TypeLabel type={r.type} />
        <h2 className="mt-1 font-display text-xl font-semibold leading-snug">{r.title}</h2>
        {r.author && <p className="text-sm text-ink-2">{r.author}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <StatusPill tone={scan.tone}>{scan.label}</StatusPill>
        {r.fileUrl && r.fileUrl.startsWith('http') && (
          <a
            href={r.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm prose-link"
          >
            Open the file
            <ExternalLink className="size-3.5" aria-hidden />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        )}
      </div>
      {r.scanStatus !== 'CLEAN' && (
        <p className="text-sm text-ink-2">
          {r.scanStatus === 'INFECTED'
            ? 'The scanner flagged this file. Reject it rather than publishing.'
            : r.scanStatus === 'ERROR'
              ? 'The virus scan failed, so this file has not been checked.'
              : 'The virus scan hasn’t finished. Wait for it before publishing.'}
        </p>
      )}

      <dl className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-sm">
        <dt className="text-ink-2">Uploader</dt>
        <dd className="min-w-0">
          <Link href={`/user/${r.uploadedBy.id}`} className="font-semibold hover:underline">
            {r.uploadedBy.name}
          </Link>
          <span className="block truncate text-ink-2">{r.uploadedBy.email}</span>
        </dd>
        <dt className="text-ink-2">Category</dt>
        <dd>{r.category.name}</dd>
        {r.language && (
          <>
            <dt className="text-ink-2">Language</dt>
            <dd className="uppercase">{r.language}</dd>
          </>
        )}
        {(size(r.fileSize) || r.pageCount) && (
          <>
            <dt className="text-ink-2">File</dt>
            <dd className="tabular">
              {[size(r.fileSize), r.pageCount && `${r.pageCount} pages`]
                .filter(Boolean)
                .join(' · ')}
            </dd>
          </>
        )}
        <dt className="text-ink-2">Added</dt>
        <dd>
          {new Date(r.createdAt).toLocaleString(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
          })}
        </dd>
        {r.tags && r.tags.length > 0 && (
          <>
            <dt className="text-ink-2">Tags</dt>
            <dd>{r.tags.map((t) => t.tag.name).join(', ')}</dd>
          </>
        )}
      </dl>

      {r.description ? (
        <p className="max-h-48 overflow-y-auto whitespace-pre-wrap border-l-2 border-rule pl-3 text-sm">
          {r.description}
        </p>
      ) : (
        <p className="text-sm text-ink-2">No description.</p>
      )}

      {rejecting ? (
        <form
          noValidate
          className="flex flex-col gap-3 border-t border-rule pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!reason.trim()) {
              setReasonError('Tell the uploader why, so they can fix it.');
              document.getElementById('reject-reason')?.focus();
              return;
            }
            onReject(reason.trim());
          }}
        >
          <Field
            label="Reason for rejecting"
            id="reject-reason"
            error={reasonError}
            hint="Sent to the uploader. The upload is deleted."
          >
            <Textarea
              value={reason}
              rows={3}
              onChange={(e) => {
                setReason(e.target.value);
                if (reasonError) setReasonError('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.stopPropagation();
                  setRejecting(false);
                }
              }}
            />
          </Field>
          <div className="flex gap-2">
            <Button type="submit" variant="danger" disabled={busy}>
              Reject and delete
            </Button>
            <Button variant="ghost" onClick={() => setRejecting(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap gap-2 border-t border-rule pt-4">
          <Button onClick={onApprove} disabled={busy || r.scanStatus === 'INFECTED'}>
            Approve{' '}
            <kbd className="ml-1 hidden font-mono text-xs opacity-70 pointer-fine:inline">A</kbd>
          </Button>
          <Button variant="secondary" onClick={() => setRejecting(true)} disabled={busy}>
            Reject{' '}
            <kbd className="ml-1 hidden font-mono text-xs opacity-70 pointer-fine:inline">R</kbd>
          </Button>
        </div>
      )}
    </div>
  );
}

export default function PendingPage() {
  const [items, setItems] = useState<Pending[] | null>(null);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [rejecting, setRejecting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [bulkReject, setBulkReject] = useState(false);
  const [bulkReason, setBulkReason] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const load = useCallback((p: number, q: string) => {
    const params = new URLSearchParams({ page: String(p), limit: String(LIMIT) });
    if (q) params.set('search', q);
    http
      .get(`/admin/pending?${params}`)
      .then(({ data }) => {
        setItems(data.data);
        setTotal(data.meta.total);
        setPages(data.meta.pages || 1);
        setError('');
      })
      .catch((err) => setError(getErrorMessage(err, "Couldn't load the queue.")));
  }, []);

  useEffect(() => load(page, query), [load, page]); // eslint-disable-line react-hooks/exhaustive-deps

  const current = items?.[active];

  const removeFromList = (ids: string[]) => {
    setItems((prev) => (prev ?? []).filter((r) => !ids.includes(r.id)));
    setTotal((t) => Math.max(0, t - ids.length));
    setSelected(new Set());
    setRejecting(false);
    setActive((i) => Math.max(0, Math.min(i, (items?.length ?? 1) - ids.length - 1)));
  };

  const approve = async (r: Pending) => {
    setBusy(true);
    try {
      await http.patch(`/admin/resources/${r.id}/publish`);
      removeFromList([r.id]);
      setStatus(`Approved “${r.title}”.`);
    } catch (err) {
      setStatus(getErrorMessage(err, `Couldn't approve “${r.title}”.`));
    } finally {
      setBusy(false);
    }
  };

  const reject = async (r: Pending, reason: string) => {
    setBusy(true);
    try {
      await http.delete(`/admin/resources/${r.id}/reject`, { data: { reason } });
      removeFromList([r.id]);
      setSheetOpen(false);
      setStatus(`Rejected “${r.title}”.`);
    } catch (err) {
      setStatus(getErrorMessage(err, `Couldn't reject “${r.title}”.`));
    } finally {
      setBusy(false);
    }
  };

  const bulk = async (mode: 'publish' | 'reject') => {
    const ids = [...selected];
    if (mode === 'reject' && !bulkReason.trim()) {
      document.getElementById('bulk-reason')?.focus();
      return;
    }
    setBusy(true);
    try {
      const { data } = await http.post(
        mode === 'publish' ? '/admin/resources/bulk-publish' : '/admin/resources/bulk-reject',
        mode === 'publish' ? { ids } : { ids, reason: bulkReason.trim() }
      );
      setStatus(data?.message ?? `${mode === 'publish' ? 'Approved' : 'Rejected'} ${ids.length}.`);
      setBulkReject(false);
      setBulkReason('');
      setSelected(new Set());
      load(page, query);
    } catch (err) {
      setStatus(getErrorMessage(err, 'That bulk action failed. Nothing was changed.'));
    } finally {
      setBusy(false);
    }
  };

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const focusRow = (i: number) =>
    requestAnimationFrame(() =>
      document.querySelector<HTMLElement>(`[data-row="${i}"] a`)?.focus({ preventScroll: false })
    );

  // j/k to move, a to approve, r to reject, x to select. Ignored while typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        t.closest('input, textarea, select, [contenteditable], dialog')
      )
        return;
      if (!items?.length || busy) return;
      const k = e.key.toLowerCase();
      if (k === 'j' || k === 'k') {
        e.preventDefault();
        setRejecting(false);
        setActive((i) => {
          const n = k === 'j' ? Math.min(items.length - 1, i + 1) : Math.max(0, i - 1);
          focusRow(n);
          return n;
        });
      } else if (k === 'a' && current && current.scanStatus !== 'INFECTED') {
        e.preventDefault();
        approve(current);
      } else if (k === 'r' && current) {
        e.preventDefault();
        setRejecting(true);
        if (!window.matchMedia('(min-width: 80rem)').matches) setSheetOpen(true);
      } else if (k === 'x' && current) {
        e.preventDefault();
        toggle(current.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const open = (i: number) => {
    setActive(i);
    setRejecting(false);
    if (!window.matchMedia('(min-width: 80rem)').matches) setSheetOpen(true);
  };

  const preview = current && (
    <Preview
      key={current.id}
      r={current}
      busy={busy}
      rejecting={rejecting}
      setRejecting={setRejecting}
      onApprove={() => {
        approve(current);
        setSheetOpen(false);
      }}
      onReject={(reason) => reject(current, reason)}
    />
  );

  const allOnPage = !!items?.length && items.every((r) => selected.has(r.id));

  return (
    <>
      <PageHeader
        eyebrow="Review"
        title="Pending"
        description={
          items
            ? `${total.toLocaleString()} waiting. Nothing here is public until it's approved.`
            : undefined
        }
        actions={
          <form role="search" onSubmit={(e) => e.preventDefault()} className="w-full sm:w-72">
            <Field label="Search the queue" id="pending-search" hideLabel>
              <Input
                type="search"
                placeholder="Title, uploader or category"
                value={query}
                onChange={(e) => {
                  const q = e.target.value;
                  setQuery(q);
                  clearTimeout(timer.current);
                  timer.current = setTimeout(() => {
                    setActive(0);
                    if (page === 1) load(1, q);
                    else setPage(1);
                  }, 300);
                }}
              />
            </Field>
          </form>
        }
      />

      <p role="status" className="sr-only">
        {status}
      </p>
      {status && (
        <p aria-hidden className="mb-3 text-sm text-ink-2">
          {status}
        </p>
      )}
      {error && (
        <Alert
          tone="error"
          className="mb-4"
          action={
            <Button size="sm" variant="secondary" onClick={() => load(page, query)}>
              Try again
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {selected.size > 0 && (
        <div className="sticky top-14 z-20 mb-3 flex flex-wrap items-center gap-2 rounded-control border border-ink bg-surface p-2 pl-3">
          <span className="text-sm font-semibold tabular">{selected.size} selected</span>
          {bulkReject ? (
            <>
              <label htmlFor="bulk-reason" className="sr-only">
                Reason for rejecting all selected
              </label>
              <input
                id="bulk-reason"
                value={bulkReason}
                onChange={(e) => setBulkReason(e.target.value)}
                placeholder="Reason, sent to each uploader"
                className="h-9 min-w-0 flex-1 rounded-control border border-field bg-surface px-3 text-sm focus-visible:border-ink focus-visible:outline-none"
              />
              <Button
                size="sm"
                variant="danger"
                onClick={() => bulk('reject')}
                disabled={busy || !bulkReason.trim()}
              >
                Reject {selected.size}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setBulkReject(false)}>
                Cancel
              </Button>
            </>
          ) : (
            <>
              <span className="flex-1" />
              <Button size="sm" onClick={() => bulk('publish')} disabled={busy}>
                Approve {selected.size}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setBulkReject(true)}>
                Reject {selected.size}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>
                Clear
              </Button>
            </>
          )}
        </div>
      )}

      <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-8">
        <div className="min-w-0">
          <Table label="Pending uploads" minWidth="36rem">
            <THead>
              <tr>
                <Th className="w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all on this page"
                    checked={allOnPage}
                    onChange={() =>
                      setSelected(allOnPage ? new Set() : new Set(items?.map((r) => r.id)))
                    }
                    className="size-4 accent-[var(--ink)]"
                  />
                </Th>
                <Th>Title</Th>
                <Th>Type</Th>
                <Th className="xl:hidden">Uploader</Th>
                <Th>Scan</Th>
                <Th className="text-right">Waiting</Th>
              </tr>
            </THead>
            <tbody>
              {items === null ? (
                <TableMessage colSpan={6}>Loading…</TableMessage>
              ) : items.length === 0 ? (
                <TableMessage colSpan={6}>
                  {query ? `Nothing matches “${query}”.` : 'The queue is empty.'}
                </TableMessage>
              ) : (
                items.map((r, i) => {
                  const scan = SCAN[r.scanStatus ?? 'PENDING'];
                  return (
                    <Tr
                      key={r.id}
                      data-row={i}
                      selected={i === active}
                      className="cursor-pointer"
                      onClick={() => open(i)}
                    >
                      <Td onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          aria-label={`Select ${r.title}`}
                          checked={selected.has(r.id)}
                          onChange={() => toggle(r.id)}
                          className="size-4 accent-[var(--ink)]"
                        />
                      </Td>
                      <Td className="max-w-[18rem]">
                        <a
                          href={`#preview`}
                          onClick={(e) => {
                            e.preventDefault();
                            open(i);
                          }}
                          aria-current={i === active ? 'true' : undefined}
                          className={cn(
                            'block truncate font-semibold hover:underline',
                            i === active && 'underline'
                          )}
                        >
                          {r.title}
                        </a>
                      </Td>
                      <Td>
                        <TypeLabel type={r.type} />
                      </Td>
                      <Td className="max-w-[10rem] truncate text-ink-2 xl:hidden">
                        {r.uploadedBy.name}
                      </Td>
                      <Td>
                        <StatusPill tone={scan.tone}>{scan.label}</StatusPill>
                      </Td>
                      <Td className="whitespace-nowrap text-right text-ink-2 tabular">
                        {ago(r.createdAt)}
                      </Td>
                    </Tr>
                  );
                })
              )}
            </tbody>
          </Table>
          {pages > 1 && (
            <Pagination
              className="mt-4"
              currentPage={page}
              totalPages={pages}
              onPageChange={setPage}
            />
          )}
          <p className="mt-4 hidden text-xs text-ink-2 pointer-fine:block">
            Keys: <kbd className="font-mono">J</kbd>/<kbd className="font-mono">K</kbd> move,{' '}
            <kbd className="font-mono">A</kbd> approve, <kbd className="font-mono">R</kbd> reject
            with a reason, <kbd className="font-mono">X</kbd> select.
          </p>
        </div>

        <aside id="preview" aria-label="Preview" className="hidden xl:block">
          <div className="sticky top-20 rounded-control border border-rule bg-surface p-5">
            {preview ?? <p className="text-sm text-ink-2">Choose an upload to see it here.</p>}
          </div>
        </aside>
      </div>

      <Sheet
        open={sheetOpen && !!current}
        onClose={() => setSheetOpen(false)}
        title="Review upload"
        placement="side"
      >
        {preview}
      </Sheet>
    </>
  );
}
