'use client';
import { useCallback, useEffect, useState } from 'react';
import { http } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { useAuthStore } from '@/store/auth.store';
import { PageHeader } from '@/components/ui/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { StatusPill } from '@/components/ui/StatusPill';
import { EmptyState } from '@/components/catalog/EmptyState';
import { TypeLabel } from '@/components/catalog/TypeLabel';
import { ConfirmAction, StatusLine, shortDate } from '@/components/admin/kit';

interface Quarantined {
  id: string;
  title: string;
  type: string;
  mimeType: string | null;
  fileSize: number | null;
  scanStatus: 'INFECTED' | 'ERROR';
  scanError: string | null;
  createdAt: string;
  updatedAt: string;
  uploadedBy: { id: string; name: string; email: string };
  category: { id: string; name: string };
}

const bytes = (b: number | null) =>
  !b
    ? null
    : b < 1048576
      ? `${Math.max(1, Math.round(b / 1024))} KB`
      : `${(b / 1048576).toFixed(1)} MB`;

export default function QuarantinePage() {
  const isAdmin = useAuthStore((s) => s.user?.role === 'ADMIN');
  const [items, setItems] = useState<Quarantined[] | null>(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  const load = useCallback(() => {
    http
      .get('/admin/quarantine')
      .then(({ data }) => {
        setItems(Array.isArray(data) ? data : (data.data ?? []));
        setError('');
      })
      .catch((err) => setError(getErrorMessage(err, "Couldn't load quarantine.")));
  }, []);
  useEffect(load, [load]);

  const act = async (r: Quarantined, kind: 'release' | 'delete') => {
    try {
      if (kind === 'release') await http.patch(`/admin/quarantine/${r.id}/release`);
      else await http.delete(`/admin/quarantine/${r.id}`);
      setItems((prev) => (prev ?? []).filter((x) => x.id !== r.id));
      setStatus(
        kind === 'release' ? `Released “${r.title}” to the pending queue.` : `Deleted “${r.title}”.`
      );
    } catch (err) {
      setStatus(getErrorMessage(err, 'That didn’t work. Nothing was changed.'));
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Review"
        title="Quarantine"
        description="Uploads the virus scanner flagged, or couldn’t check. They are hidden from everyone."
      />
      <StatusLine>{status}</StatusLine>
      {error && (
        <Alert
          tone="error"
          className="mb-4"
          action={
            <Button size="sm" variant="secondary" onClick={load}>
              Try again
            </Button>
          }
        >
          {error}
        </Alert>
      )}
      {items === null ? (
        !error && <div aria-busy="true" className="h-32 animate-pulse rounded-control bg-sunken" />
      ) : items.length === 0 ? (
        <EmptyState>Nothing in quarantine.</EmptyState>
      ) : (
        <ul className="border-t border-rule">
          {items.map((r) => (
            <li
              key={r.id}
              className="grid gap-3 border-b border-rule py-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-start"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill tone={r.scanStatus === 'INFECTED' ? 'error' : 'warning'}>
                    {r.scanStatus === 'INFECTED' ? 'Infected' : 'Scan failed'}
                  </StatusPill>
                  <TypeLabel type={r.type} />
                </div>
                <h2 className="mt-1.5 font-semibold">{r.title}</h2>
                {r.scanError && (
                  <p className="mt-1 break-words font-mono text-xs text-ink-2">{r.scanError}</p>
                )}
                <p className="mt-1.5 text-xs text-ink-2">
                  {[
                    r.uploadedBy.name,
                    r.category?.name,
                    bytes(r.fileSize),
                    r.mimeType,
                    `flagged ${shortDate(r.updatedAt)}`,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
              {isAdmin ? (
                <div className="flex flex-wrap gap-1 md:justify-end">
                  <ConfirmAction
                    label="Release"
                    name={r.title}
                    question={
                      r.scanStatus === 'INFECTED' ? 'Sure it’s a false alarm?' : 'Send to pending?'
                    }
                    confirmLabel="Release"
                    onConfirm={() => act(r, 'release')}
                  />
                  <ConfirmAction
                    label="Delete"
                    name={r.title}
                    question="Delete the file for good?"
                    onConfirm={() => act(r, 'delete')}
                  />
                </div>
              ) : (
                <p className="text-xs text-ink-2">An admin decides what happens to these.</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
