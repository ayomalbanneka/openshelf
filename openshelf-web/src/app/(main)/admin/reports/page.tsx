'use client';
import { useState } from 'react';
import Link from 'next/link';
import { http } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { PageHeader } from '@/components/ui/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Pagination } from '@/components/ui/Pagination';
import { Segmented } from '@/components/ui/Segmented';
import { StatusPill } from '@/components/ui/StatusPill';
import { EmptyState } from '@/components/catalog/EmptyState';
import { TypeLabel } from '@/components/catalog/TypeLabel';
import { StatusLine, shortDate, usePaged } from '@/components/admin/kit';

type ReportStatus = 'OPEN' | 'RESOLVED' | 'DISMISSED';
interface Report {
  id: string;
  reason: string;
  details: string | null;
  status: ReportStatus;
  createdAt: string;
  resource: { id: string; title: string; slug: string; type: string };
  reportedBy: { id: string; name: string; email: string };
}

const REASONS: Record<string, string> = {
  SPAM: 'Spam',
  COPYRIGHT: 'Copyright',
  INAPPROPRIATE: 'Inappropriate',
  MISINFORMATION: 'Misinformation',
  BROKEN_FILE: 'Broken file',
  OTHER: 'Other',
};

const TABS: { value: ReportStatus | 'ALL'; label: string }[] = [
  { value: 'OPEN', label: 'Open' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'DISMISSED', label: 'Dismissed' },
  { value: 'ALL', label: 'All' },
];

export default function ReportsPage() {
  const [tab, setTab] = useState<ReportStatus | 'ALL'>('OPEN');
  const list = usePaged<Report>('/admin/reports', { status: tab }, 15);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const decide = async (r: Report, next: 'RESOLVED' | 'DISMISSED') => {
    setBusy(r.id);
    try {
      await http.patch(`/admin/reports/${r.id}`, { status: next });
      if (tab === 'OPEN') list.mutate((items) => items.filter((x) => x.id !== r.id), -1);
      else list.mutate((items) => items.map((x) => (x.id === r.id ? { ...x, status: next } : x)));
      setStatus(
        `${next === 'RESOLVED' ? 'Resolved' : 'Dismissed'} the report on “${r.resource.title}”.`
      );
    } catch (err) {
      setStatus(getErrorMessage(err, 'That didn’t work. Nothing was changed.'));
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Review"
        title="Reports"
        description="Problems readers flagged on resources."
      />
      <div className="mb-4">
        <Segmented
          label="Report status"
          value={tab}
          onChange={(v) => setTab(v as ReportStatus | 'ALL')}
          items={TABS.map((t) => ({
            ...t,
            count: t.value === tab && list.items ? list.total : undefined,
          }))}
        />
      </div>
      <StatusLine>{status}</StatusLine>
      {list.error && (
        <Alert
          tone="error"
          className="mb-4"
          action={
            <Button size="sm" variant="secondary" onClick={list.reload}>
              Try again
            </Button>
          }
        >
          {list.error}
        </Alert>
      )}
      {list.items === null ? (
        !list.error && (
          <div aria-busy="true" className="h-32 animate-pulse rounded-control bg-sunken" />
        )
      ) : list.items.length === 0 ? (
        <EmptyState>{tab === 'OPEN' ? 'No open reports.' : 'Nothing here.'}</EmptyState>
      ) : (
        <ul className="border-t border-rule">
          {list.items.map((r) => (
            <li
              key={r.id}
              className="grid gap-3 border-b border-rule py-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-start"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill
                    tone={
                      r.reason === 'COPYRIGHT' || r.reason === 'INAPPROPRIATE' ? 'error' : 'warning'
                    }
                  >
                    {REASONS[r.reason] ?? r.reason}
                  </StatusPill>
                  {r.status !== 'OPEN' && (
                    <StatusPill tone={r.status === 'RESOLVED' ? 'success' : 'neutral'}>
                      {r.status === 'RESOLVED' ? 'Resolved' : 'Dismissed'}
                    </StatusPill>
                  )}
                </div>
                <h2 className="mt-1.5 font-semibold">
                  <Link href={`/resources/${r.resource.slug}`} className="hover:underline">
                    {r.resource.title}
                  </Link>
                </h2>
                <TypeLabel type={r.resource.type} className="mt-0.5" />
                {r.details && (
                  <blockquote className="mt-2 max-w-[65ch] border-l-2 border-rule pl-3 text-sm">
                    {r.details}
                  </blockquote>
                )}
                <p className="mt-2 text-xs text-ink-2">
                  {r.reportedBy.name} · {shortDate(r.createdAt)}
                </p>
              </div>
              {r.status === 'OPEN' && (
                <div className="flex flex-wrap gap-2 md:justify-end">
                  <Button size="sm" onClick={() => decide(r, 'RESOLVED')} disabled={busy === r.id}>
                    Resolve
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => decide(r, 'DISMISSED')}
                    disabled={busy === r.id}
                  >
                    Dismiss
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {list.pages > 1 && (
        <Pagination
          className="mt-4"
          currentPage={list.page}
          totalPages={list.pages}
          onPageChange={list.setPage}
        />
      )}
    </>
  );
}
