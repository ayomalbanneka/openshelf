'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth.store';
import { http } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { PageHeader } from '@/components/ui/PageHeader';
import { Stat } from '@/components/ui/Stat';
import { Alert } from '@/components/ui/Alert';
import { Button, ButtonLink } from '@/components/ui/Button';
import { StatusPill } from '@/components/ui/StatusPill';
import { Table, THead, Th, Tr, Td } from '@/components/ui/Table';
import { TypeLabel } from '@/components/catalog/TypeLabel';

interface Stats {
  totalUsers: number;
  totalResources: number;
  publishedResources: number;
  pendingResources: number;
  totalReviews: number;
  totalClubs: number;
  totalTags: number;
}
interface RecentUpload {
  id: string;
  title: string;
  slug: string;
  type: string;
  createdAt: string;
  isPublished: boolean;
  uploadedBy: { id: string; name: string };
  category: { name: string };
}
interface Data {
  stats: Stats;
  recentUploads: RecentUpload[];
  resourcesByType?: { type: string; _count: number }[];
  usersByRole?: { role: string; _count: number }[];
  uploadsByDay?: { date: string; count: number }[];
}

const n = (v: number) => Number(v).toLocaleString();

/** Seven days of uploads. One series, so no legend; values on hover or focus and in a hidden table. */
function UploadsByDay({ days }: { days: { label: string; full: string; value: number }[] }) {
  const max = Math.max(...days.map((d) => d.value), 1);
  const total = days.reduce((s, d) => s + d.value, 0);
  return (
    <figure>
      <figcaption className="mb-4 flex items-baseline justify-between gap-4">
        <span className="font-display text-xl font-semibold">Uploads, last 7 days</span>
        <span className="font-mono text-xs text-ink-2 tabular">{n(total)} total</span>
      </figcaption>
      <div className="grid h-36 grid-cols-7 items-end gap-2 border-b border-rule" aria-hidden>
        {days.map((d) => (
          <div
            key={d.full}
            className="group relative flex h-full flex-col justify-end"
            tabIndex={-1}
          >
            <span className="pointer-events-none absolute -top-1 left-1/2 z-10 hidden -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-control bg-ink px-2 py-1 text-xs text-paper group-hover:block">
              {d.full}: {d.value}
            </span>
            <div
              className="mx-auto w-full max-w-10 rounded-t-[4px] bg-ink"
              style={{
                height: d.value ? `${(d.value / max) * 100}%` : '2px',
                opacity: d.value ? 1 : 0.25,
              }}
            />
          </div>
        ))}
      </div>
      <div
        className="mt-1.5 grid grid-cols-7 gap-2 text-center font-mono text-xs text-ink-2"
        aria-hidden
      >
        {days.map((d) => (
          <span key={d.full}>{d.label}</span>
        ))}
      </div>
      <table className="sr-only">
        <caption>Uploads per day</caption>
        <tbody>
          {days.map((d) => (
            <tr key={d.full}>
              <th scope="row">{d.full}</th>
              <td>{d.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

/** Resources per type as labelled horizontal bars. The label and number carry the data; the bar is a guide. */
function ByType({ rows }: { rows: { type: string; value: number }[] }) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <figure>
      <figcaption className="mb-4 font-display text-xl font-semibold">Resources by type</figcaption>
      <dl className="flex flex-col gap-3">
        {rows.map((r) => (
          <div
            key={r.type}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-1 text-sm"
          >
            <dt>
              <TypeLabel type={r.type} className="text-sm text-ink [&_svg]:text-ink-2" />
            </dt>
            <dd className="font-mono tabular">{n(r.value)}</dd>
            <dd className="col-span-2 h-2 rounded-full bg-sunken" aria-hidden>
              <div
                className="h-full rounded-full bg-ink"
                style={{ width: `${(r.value / max) * 100}%` }}
              />
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

export default function AdminDashboard() {
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'ADMIN';
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    http
      .get('/admin/stats')
      .then((r) => {
        setData(r.data);
        setError('');
      })
      .catch((err) => setError(getErrorMessage(err, "Couldn't load the dashboard.")));
  }, []);

  useEffect(load, [load]);

  const header = <PageHeader eyebrow={isAdmin ? 'Admin' : 'Moderation'} title="Dashboard" />;

  if (error && !data) {
    return (
      <>
        {header}
        <Alert
          tone="error"
          action={
            <Button variant="secondary" size="sm" onClick={load}>
              Try again
            </Button>
          }
        >
          {error}
        </Alert>
      </>
    );
  }

  if (!data) {
    return (
      <div aria-busy="true">
        {header}
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-[6.5rem] animate-pulse rounded-control bg-sunken" />
          ))}
        </div>
      </div>
    );
  }

  const { stats, recentUploads = [] } = data;
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    const found = data.uploadsByDay?.find((x) => String(x.date).startsWith(key));
    return {
      label: d.toLocaleDateString(undefined, { weekday: 'narrow' }),
      full: d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }),
      value: Number(found?.count ?? 0),
    };
  });
  const byType = (data.resourcesByType ?? [])
    .map((t) => ({ type: t.type, value: Number(t._count) }))
    .sort((a, b) => b.value - a.value);
  const roles = data.usersByRole ?? [];

  return (
    <>
      {header}

      {stats.pendingResources > 0 && (
        <Alert
          tone="warning"
          className="mb-6"
          title={`${n(stats.pendingResources)} ${stats.pendingResources === 1 ? 'upload is' : 'uploads are'} waiting for review`}
          action={
            <ButtonLink href="/admin/pending" size="sm">
              Review
            </ButtonLink>
          }
        >
          They stay hidden until someone approves them.
        </Alert>
      )}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat
          label="Pending"
          value={n(stats.pendingResources)}
          href="/admin/pending"
          attention={stats.pendingResources > 0}
        />
        <Stat
          label="Resources"
          value={n(stats.totalResources)}
          note={`${n(stats.publishedResources)} published`}
          href={isAdmin ? '/admin/resources' : undefined}
        />
        <Stat
          label="Users"
          value={n(stats.totalUsers)}
          href={isAdmin ? '/admin/users' : undefined}
        />
        <Stat label="Reviews" value={n(stats.totalReviews)} />
        {isAdmin && (
          <>
            <Stat label="Clubs" value={n(stats.totalClubs)} href="/admin/clubs" />
            <Stat label="Tags" value={n(stats.totalTags)} href="/admin/tags" />
          </>
        )}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <UploadsByDay days={days} />
        {byType.length > 0 && <ByType rows={byType} />}
      </div>

      {isAdmin && roles.length > 0 && (
        <section aria-labelledby="roles" className="mt-10">
          <h2 id="roles" className="mb-3 font-display text-xl font-semibold">
            Accounts by role
          </h2>
          <dl className="flex flex-wrap gap-x-10 gap-y-3">
            {roles.map((r) => (
              <div key={r.role} className="flex flex-col-reverse">
                <dt className="text-sm capitalize text-ink-2">{r.role.toLowerCase()}</dt>
                <dd className="font-display text-2xl font-semibold tabular">{n(r._count)}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="mt-10">
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <h2 id="recent" className="font-display text-xl font-semibold">
            Recent uploads
          </h2>
          {isAdmin && (
            <Link href="/admin/resources" className="text-sm prose-link">
              All resources
            </Link>
          )}
        </div>
        <Table label="Recent uploads" minWidth="44rem">
          <THead>
            <tr>
              <Th>Title</Th>
              <Th>Type</Th>
              <Th>Uploaded by</Th>
              <Th>Status</Th>
              <Th className="text-right">Added</Th>
            </tr>
          </THead>
          <tbody>
            {recentUploads.map((r) => (
              <Tr key={r.id}>
                <Td className="max-w-[20rem]">
                  <Link
                    href={r.isPublished ? `/resources/${r.slug}` : '/admin/pending'}
                    className="block truncate font-semibold hover:underline"
                  >
                    {r.title}
                  </Link>
                </Td>
                <Td>
                  <TypeLabel type={r.type} />
                </Td>
                <Td className="text-ink-2">{r.uploadedBy?.name}</Td>
                <Td>
                  <StatusPill tone={r.isPublished ? 'success' : 'warning'}>
                    {r.isPublished ? 'Published' : 'Pending'}
                  </StatusPill>
                </Td>
                <Td className="whitespace-nowrap text-right text-ink-2 tabular">
                  {new Date(r.createdAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })}
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      </section>
    </>
  );
}
