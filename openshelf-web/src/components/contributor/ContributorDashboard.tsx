'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Upload } from 'lucide-react';
import { http } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { Container } from '@/components/ui/Container';
import { PageHeader } from '@/components/ui/PageHeader';
import { Stat } from '@/components/ui/Stat';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { StatusPill } from '@/components/ui/StatusPill';
import { Table, THead, Th, Tr, Td } from '@/components/ui/Table';
import { TypeLabel } from '@/components/catalog/TypeLabel';
import { EmptyState } from '@/components/catalog/EmptyState';

interface Overview {
  totalUploads: number;
  publishedCount: number;
  pendingCount: number;
  totalReviews: number;
  totalDownloads: number;
  followerCount: number;
}

interface Row {
  id: string;
  title: string;
  slug: string;
  type: string;
  isPublished?: boolean;
  downloadCount: number;
  createdAt?: string;
  _count: { reviews: number };
}

interface Stats {
  overview: Overview;
  recentActivity: Row[];
  topResources: Row[];
}

const n = (v: number) => v.toLocaleString();

const relDate = (iso: string) => {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days} days ago`;
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

function ResourceTable({ label, rows, recent }: { label: string; rows: Row[]; recent?: boolean }) {
  return (
    <Table label={label} minWidth="34rem">
      <THead>
        <tr>
          <Th>Title</Th>
          {recent ? <Th>Status</Th> : <Th>Type</Th>}
          <Th className="text-right">Downloads</Th>
          <Th className="text-right">Reviews</Th>
          {recent && <Th className="text-right">Added</Th>}
        </tr>
      </THead>
      <tbody>
        {rows.map((r) => (
          <Tr key={r.id}>
            <Td className="max-w-[18rem]">
              <Link
                href={`/resources/${r.slug}`}
                className="block truncate font-semibold hover:underline"
              >
                {r.title}
              </Link>
            </Td>
            <Td>
              {recent ? (
                <StatusPill tone={r.isPublished ? 'success' : 'warning'}>
                  {r.isPublished ? 'Published' : 'In review'}
                </StatusPill>
              ) : (
                <TypeLabel type={r.type} />
              )}
            </Td>
            <Td className="text-right tabular">{n(r.downloadCount)}</Td>
            <Td className="text-right tabular">{n(r._count.reviews)}</Td>
            {recent && (
              <Td className="whitespace-nowrap text-right text-ink-2">
                {r.createdAt ? relDate(r.createdAt) : ''}
              </Td>
            )}
          </Tr>
        ))}
      </tbody>
    </Table>
  );
}

export function ContributorDashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    http
      .get('/users/me/stats')
      .then(({ data }) => setStats(data))
      .catch(() => setError(true));
  }, []);

  useEffect(load, [load]);

  const retry = () => {
    setError(false);
    load();
  };

  const header = (
    <PageHeader
      eyebrow="Your uploads"
      title="Dashboard"
      description="How the things you've shared are doing."
      actions={
        <ButtonLink href="/upload">
          <Upload className="size-4" aria-hidden />
          Upload
        </ButtonLink>
      }
    />
  );

  if (error) {
    return (
      <Container className="py-8 sm:py-12">
        {header}
        <Alert
          tone="error"
          title="Couldn't load your dashboard"
          action={
            <Button variant="secondary" onClick={retry}>
              Try again
            </Button>
          }
        >
          Check your connection. Nothing you uploaded is affected.
        </Alert>
      </Container>
    );
  }

  if (!stats) {
    return (
      <Container className="py-8 sm:py-12" aria-busy="true">
        {header}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="h-[6.5rem] animate-pulse rounded-control bg-sunken" />
          ))}
        </div>
        <p className="sr-only" role="status">
          Loading your dashboard
        </p>
      </Container>
    );
  }

  const { overview: o, recentActivity, topResources } = stats;

  if (o.totalUploads === 0) {
    return (
      <Container className="py-8 sm:py-12">
        {header}
        <EmptyState action={<ButtonLink href="/upload">Upload your first resource</ButtonLink>}>
          Nothing uploaded yet. Once you share something, its downloads and reviews show up here.
        </EmptyState>
      </Container>
    );
  }

  return (
    <Container className="py-8 sm:py-12">
      {header}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
        <Stat
          label="Published"
          value={n(o.publishedCount)}
          note={`of ${n(o.totalUploads)} uploaded`}
        />
        <Stat
          label="In review"
          value={n(o.pendingCount)}
          note={o.pendingCount ? 'Waiting for a moderator' : 'Nothing waiting'}
          attention={o.pendingCount > 0}
        />
        <Stat label="Downloads" value={n(o.totalDownloads)} note="All time" />
        <Stat label="Reviews" value={n(o.totalReviews)} note="Received" />
        <Stat
          label="Followers"
          value={n(o.followerCount)}
          href={user ? `/user/${user.id}` : undefined}
          className="col-span-2 md:col-span-1"
        />
      </div>

      <section aria-labelledby="recent-title" className="mt-10">
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <h2 id="recent-title" className="font-display text-2xl font-semibold">
            Recent uploads
          </h2>
          {user && (
            <Link href={`/user/${user.id}`} className="text-sm prose-link">
              All on your profile
            </Link>
          )}
        </div>
        <ResourceTable label="Recent uploads" rows={recentActivity} recent />
      </section>

      {topResources.length > 0 && (
        <section aria-labelledby="top-title" className="mt-10">
          <h2 id="top-title" className="mb-3 font-display text-2xl font-semibold">
            Most downloaded
          </h2>
          <ResourceTable label="Most downloaded" rows={topResources} />
        </section>
      )}
    </Container>
  );
}
