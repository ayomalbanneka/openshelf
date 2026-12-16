'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { http } from '@/lib/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { Stat } from '@/components/ui/Stat';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Field, Select } from '@/components/ui/Field';
import { StatusPill, type StatusTone } from '@/components/ui/StatusPill';
import { Table, THead, Th, Tr, Td } from '@/components/ui/Table';

type AlertSeverity = 'critical' | 'warning';

interface Metrics {
  system: {
    uptime: number;
    uptimeHuman: string;
    startedAt?: string;
    nodeVersion: string;
    platform: string;
    cpuCount: number;
    loadAvg: string[];
  };
  memory: {
    heapUsed: number;
    heapTotal: number;
    rss: number;
    systemTotal: number;
    systemFree: number;
    systemUsedPct: string;
    heapUsedPct: string;
  };
  requests: {
    total: number;
    active: number;
    errorRate: string;
    avgResponseMs: number;
    latency?: {
      avgMs: number;
      p50Ms: number;
      p95Ms: number;
      p99Ms: number;
    };
    throughput?: {
      rpm: number;
      errorRpm: number;
      windowSec: number;
    };
    topRoutes: { route: string; count: number }[];
    topEndpoints?: { endpoint: string; count: number }[];
    topRouteGroups?: { route: string; count: number }[];
    statusBreakdown: Record<string, number>;
    errorTypes?: { type: string; count: number }[];
  };
  database: {
    status: string;
    latencyMs: number;
    avgQueryMs?: number;
    p95QueryMs?: number;
    slowQueries?: number;
  };
  alerts?: {
    state: 'healthy' | 'warning' | 'critical';
    items: { severity: AlertSeverity; key: string; message: string }[];
  };
}

interface StorageSnapshot {
  capturedAt: string;
  rpm: number;
  p95Ms: number;
  errorRate: number;
  memoryPct: number;
  dbLatencyMs: number;
}

interface StoragePrefix {
  objects: number;
  bytes: number;
  formatted: string;
}

interface StorageMetrics {
  totalObjects: number | null;
  totalBytes: number | null;
  totalFormatted: string;
  byPrefix: Record<string, StoragePrefix>;
  bucket: string;
  queriedAt: string;
  error?: string;
}

interface MeilisearchHealth {
  status: 'healthy' | 'degraded' | 'down';
  latencyMs: number;
  documentCount?: number | null;
  isIndexing?: boolean;
  error?: string;
}

interface EmailHealth {
  status: 'healthy' | 'degraded' | 'down';
  latencyMs: number;
  domainVerified?: boolean;
  httpStatus?: number;
  error?: string;
}

interface AuditEntry {
  id: string;
  action: string;
  targetType: string;
  targetName: string | null;
  actor: { name: string; avatarUrl: string | null; role: string };
  createdAt: string;
}

const SERVICE_TONE: Record<string, StatusTone> = {
  healthy: 'success',
  degraded: 'warning',
  down: 'error',
};

type Level = 'good' | 'warn' | 'bad';
const LEVEL_WORD: Record<Level, string> = { good: '', warn: 'Watch', bad: 'Problem' };

/** One series, so no legend. Latest value is printed; the line shows the shape. */
function Spark({
  label,
  unit,
  values,
  times,
}: {
  label: string;
  unit: string;
  values: number[];
  times: string[];
}) {
  const w = 240;
  const h = 48;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const span = max - min || 1;
  const pts = values.map(
    (v, i) => `${(i / Math.max(1, values.length - 1)) * w},${h - 2 - ((v - min) / span) * (h - 4)}`
  );
  const last = values.at(-1);
  return (
    <figure className="min-w-0">
      <figcaption className="flex items-baseline justify-between gap-2 text-sm">
        <span className="text-ink-2">{label}</span>
        <span className="font-mono tabular">
          {last ?? '—'}
          {last !== undefined && unit}
        </span>
      </figcaption>
      {values.length > 1 ? (
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="mt-1 h-12 w-full overflow-visible"
          preserveAspectRatio="none"
          aria-hidden
        >
          <polyline
            points={pts.join(' ')}
            fill="none"
            stroke="var(--ink)"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <p className="mt-1 h-12 text-xs text-ink-2">Not enough history yet.</p>
      )}
      <details className="text-xs">
        <summary className="cursor-pointer text-ink-2 underline underline-offset-2">Table</summary>
        <table className="mt-1 w-full font-mono">
          <tbody>
            {values.map((v, i) => (
              <tr key={i} className="border-b border-rule">
                <th scope="row" className="py-0.5 text-left font-normal text-ink-2">
                  {times[i]}
                </th>
                <td className="text-right tabular">
                  {v}
                  {unit}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

/** Labelled bars: the label and number carry the data. */
function Bars({
  rows,
  total,
}: {
  rows: { label: string; value: number; shown?: string }[];
  total: number;
}) {
  if (!rows.length) return <p className="text-sm text-ink-2">Nothing recorded yet.</p>;
  return (
    <dl className="flex flex-col gap-2">
      {rows.map((r) => (
        <div
          key={r.label}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-0.5"
        >
          <dt className="min-w-0 truncate font-mono text-xs">{r.label}</dt>
          <dd className="font-mono text-xs tabular">{r.shown ?? r.value.toLocaleString()}</dd>
          <dd className="col-span-2 h-1.5 rounded-full bg-sunken" aria-hidden>
            <div
              className="h-full rounded-full bg-ink"
              style={{ width: `${total ? (r.value / total) * 100 : 0}%` }}
            />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Section({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  const id = title.toLowerCase().replace(/\W+/g, '-');
  return (
    <section aria-labelledby={id} className="mt-10">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 id={id} className="font-display text-xl font-semibold">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const ago = (iso: string) => {
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  if (m < 1440) return `${Math.floor(m / 60)} h ago`;
  return `${Math.floor(m / 1440)} d ago`;
};

function download(name: string, type: string, body: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([body], { type }));
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
}

export default function MonitoringPage() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [metricsError, setMetricsError] = useState(false);
  const [history, setHistory] = useState<StorageSnapshot[]>([]);
  const [storage, setStorage] = useState<StorageMetrics | null>(null);
  const [search, setSearch] = useState<MeilisearchHealth | null>(null);
  const [email, setEmail] = useState<EmailHealth | null>(null);
  const [activity, setActivity] = useState<AuditEntry[] | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [interval, setIntervalSec] = useState(10);

  const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api').replace(
    /\/api\/?$/,
    ''
  );

  const fetchMetrics = useCallback(
    () =>
      http
        .get<Metrics>(`${apiBase}/metrics/dashboard`)
        .then(({ data }) => {
          setMetrics(data);
          setMetricsError(false);
          setLastUpdated(new Date());
        })
        .catch(() => setMetricsError(true)),
    [apiBase]
  );

  // History is optional; a failure leaves the sparklines empty.
  const fetchHistory = useCallback(
    () =>
      http
        .get<{ data: StorageSnapshot[] }>(`${apiBase}/metrics/history?points=24`)
        .then(({ data }) => setHistory(data.data ?? []))
        .catch(() => {}),
    [apiBase]
  );

  const fetchStorage = useCallback(
    () =>
      http
        .get<StorageMetrics>(`${apiBase}/metrics/storage`)
        .then(({ data }) => setStorage(data))
        .catch(() =>
          setStorage({
            totalObjects: null,
            totalBytes: null,
            totalFormatted: 'Unavailable',
            byPrefix: {},
            bucket: '',
            queriedAt: new Date().toISOString(),
            error: "Couldn't read storage. Check the bucket credentials and permissions.",
          })
        ),
    [apiBase]
  );

  const fetchSearch = useCallback(
    () =>
      http
        .get<MeilisearchHealth>(`${apiBase}/metrics/meilisearch`)
        .then(({ data }) => setSearch(data))
        .catch(() =>
          setSearch({
            status: 'down',
            latencyMs: 0,
            error: "Couldn't reach the search health check.",
          })
        ),
    [apiBase]
  );

  const fetchEmail = useCallback(
    () =>
      http
        .get<EmailHealth>(`${apiBase}/metrics/email`)
        .then(({ data }) => setEmail(data))
        .catch(() =>
          setEmail({
            status: 'down',
            latencyMs: 0,
            error: "Couldn't reach the email health check.",
          })
        ),
    [apiBase]
  );

  const fetchActivity = useCallback(
    () =>
      http
        .get<{ entries?: AuditEntry[]; data?: AuditEntry[] }>(`${apiBase}/api/admin/audit`, {
          params: { limit: 6 },
        })
        .then(({ data }) => setActivity(data.entries ?? data.data ?? []))
        .catch(() => setActivity([])),
    [apiBase]
  );

  useEffect(() => {
    fetchMetrics();
    fetchHistory();
    fetchStorage();
    fetchSearch();
    fetchEmail();
    fetchActivity();
  }, [fetchMetrics, fetchHistory, fetchStorage, fetchSearch, fetchEmail, fetchActivity]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(() => {
      fetchMetrics();
      fetchSearch();
      fetchEmail();
    }, interval * 1000);
    return () => clearInterval(id);
  }, [autoRefresh, interval, fetchMetrics, fetchSearch, fetchEmail]);

  useEffect(() => {
    const a = setInterval(fetchHistory, 5 * 60 * 1000);
    const b = setInterval(fetchActivity, 60 * 1000);
    return () => {
      clearInterval(a);
      clearInterval(b);
    };
  }, [fetchHistory, fetchActivity]);

  const header = (
    <PageHeader
      eyebrow="System"
      title="Monitoring"
      description={
        lastUpdated
          ? `Updated ${lastUpdated.toLocaleTimeString()}${autoRefresh ? `, refreshing every ${interval} s` : ', paused'}.`
          : undefined
      }
      actions={
        metrics && (
          <>
            <Field label="Refresh every" id="mon-interval" hideLabel className="w-32">
              <Select
                value={interval}
                onChange={(e) => setIntervalSec(Number(e.target.value))}
                disabled={!autoRefresh}
              >
                {[5, 10, 30, 60].map((s) => (
                  <option key={s} value={s}>
                    Every {s} s
                  </option>
                ))}
              </Select>
            </Field>
            <Button
              variant="secondary"
              onClick={() => setAutoRefresh((v) => !v)}
              aria-pressed={!autoRefresh}
            >
              {autoRefresh ? 'Pause' : 'Resume'}
            </Button>
            <Button
              variant="ghost"
              onClick={() =>
                download(
                  `monitoring-${Date.now()}.json`,
                  'application/json',
                  JSON.stringify(metrics, null, 2)
                )
              }
            >
              JSON
            </Button>
            <Button variant="ghost" onClick={exportCsv}>
              CSV
            </Button>
          </>
        )
      }
    />
  );

  function exportCsv() {
    if (!metrics) return;
    const m = metrics;
    const rows = [
      ['metric', 'value'],
      ['uptime_human', m.system.uptimeHuman],
      ['started_at', m.system.startedAt || 'n/a'],
      ['requests_total', String(m.requests.total)],
      ['requests_active', String(m.requests.active)],
      ['rpm', String(m.requests.throughput?.rpm ?? 0)],
      ['error_rpm', String(m.requests.throughput?.errorRpm ?? 0)],
      ['error_rate', m.requests.errorRate],
      ['latency_p50_ms', String(m.requests.latency?.p50Ms ?? 0)],
      ['latency_p95_ms', String(m.requests.latency?.p95Ms ?? m.requests.avgResponseMs)],
      ['latency_p99_ms', String(m.requests.latency?.p99Ms ?? 0)],
      ['db_status', m.database.status],
      ['db_latency_ms', String(m.database.latencyMs)],
      ['db_avg_query_ms', String(m.database.avgQueryMs ?? 0)],
      ['db_p95_query_ms', String(m.database.p95QueryMs ?? 0)],
      ['db_slow_queries', String(m.database.slowQueries ?? 0)],
      ['system_memory_pct', m.memory.systemUsedPct],
      ['meilisearch_status', search?.status ?? 'n/a'],
      ['meilisearch_latency_ms', String(search?.latencyMs ?? 0)],
      ['email_status', email?.status ?? 'n/a'],
      ['email_latency_ms', String(email?.latencyMs ?? 0)],
    ];
    download(
      `monitoring-${Date.now()}.csv`,
      'text/csv;charset=utf-8',
      rows.map((r) => r.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(',')).join('\n')
    );
  }

  if (!metrics) {
    return (
      <>
        {header}
        {metricsError ? (
          <Alert
            tone="error"
            action={
              <Button size="sm" variant="secondary" onClick={fetchMetrics}>
                Try again
              </Button>
            }
          >
            Couldn&apos;t reach the metrics endpoint. The API may be down, or this account
            can&apos;t read metrics.
          </Alert>
        ) : (
          <div aria-busy="true" className="grid grid-cols-2 gap-3 xl:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-[6.5rem] animate-pulse rounded-control bg-sunken" />
            ))}
          </div>
        )}
      </>
    );
  }

  const m = metrics;
  const state = m.alerts?.state ?? 'healthy';
  const p95 = m.requests.latency?.p95Ms ?? m.requests.avgResponseMs;
  const rpm = m.requests.throughput?.rpm ?? 0;
  const errPct = parseFloat(m.requests.errorRate.replace('%', '')) || 0;
  const latency: Level = p95 > 500 ? 'bad' : p95 > 250 ? 'warn' : 'good';
  const errors: Level = errPct > 2 ? 'bad' : errPct > 0.5 ? 'warn' : 'good';
  const db: Level = m.database.status === 'healthy' ? 'good' : 'bad';
  const note = (lvl: Level, text: string) =>
    lvl === 'good' ? text : `${LEVEL_WORD[lvl]} · ${text}`;

  const times = history.map((h) =>
    new Date(h.capturedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );
  const codes = Object.entries(m.requests.statusBreakdown).map(([label, value]) => ({
    label,
    value: Number(value),
  }));
  const groups = (m.requests.topRouteGroups ?? m.requests.topRoutes ?? []).map((r) => ({
    label: r.route,
    value: r.count,
  }));
  const endpoints = (m.requests.topEndpoints ?? []).map((r) => ({
    label: r.endpoint,
    value: r.count,
  }));
  const errorTypes = (m.requests.errorTypes ?? []).map((r) => ({ label: r.type, value: r.count }));
  const sum = (rows: { value: number }[]) => rows.reduce((s, r) => s + r.value, 0);

  return (
    <>
      {header}

      {state === 'healthy' ? (
        <Alert tone="success" className="mb-6">
          No alerts. Everything is within its thresholds.
        </Alert>
      ) : (
        <Alert
          tone={state === 'critical' ? 'error' : 'warning'}
          className="mb-6"
          title={state === 'critical' ? 'Critical' : 'Warning'}
        >
          <ul className="list-disc pl-5">
            {m.alerts?.items.map((a) => (
              <li key={a.key}>
                {a.severity === 'critical' && <strong>Critical: </strong>}
                {a.message}
              </li>
            ))}
          </ul>
        </Alert>
      )}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
        <Stat label="Uptime" value={m.system.uptimeHuman} note={`Node ${m.system.nodeVersion}`} />
        <Stat
          label="Requests"
          value={m.requests.total.toLocaleString()}
          note={`${m.requests.active} in flight`}
        />
        <Stat
          label="Throughput"
          value={`${rpm}/min`}
          note={`Over the last ${m.requests.throughput?.windowSec ?? 0} s`}
        />
        <Stat
          label="Latency p95"
          value={`${p95} ms`}
          note={note(latency, `p99 ${m.requests.latency?.p99Ms ?? 0} ms`)}
          attention={latency !== 'good'}
        />
        <Stat
          label="Error rate"
          value={m.requests.errorRate}
          note={note(errors, `${m.requests.throughput?.errorRpm ?? 0}/min`)}
          attention={errors !== 'good'}
        />
        <Stat
          label="Database"
          value={`${m.database.latencyMs} ms`}
          note={note(db, m.database.status)}
          attention={db !== 'good'}
        />
      </div>

      <Section title="Last 24 snapshots">
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <Spark
            label="Requests per minute"
            unit=""
            values={history.map((h) => h.rpm)}
            times={times}
          />
          <Spark
            label="Latency p95"
            unit=" ms"
            values={history.map((h) => h.p95Ms)}
            times={times}
          />
          <Spark
            label="Error rate"
            unit="%"
            values={history.map((h) => h.errorRate)}
            times={times}
          />
          <Spark
            label="Memory used"
            unit="%"
            values={history.map((h) => h.memoryPct)}
            times={times}
          />
        </div>
      </Section>

      <Section title="Services">
        <Table label="Service health" minWidth="34rem">
          <THead>
            <tr>
              <Th>Service</Th>
              <Th>Status</Th>
              <Th className="text-right">Latency</Th>
              <Th>Notes</Th>
            </tr>
          </THead>
          <tbody>
            <Tr>
              <Td className="font-semibold">Database</Td>
              <Td>
                <StatusPill tone={db === 'good' ? 'success' : 'error'}>
                  {m.database.status}
                </StatusPill>
              </Td>
              <Td className="text-right tabular">{m.database.latencyMs} ms</Td>
              <Td className="text-ink-2">
                avg query {m.database.avgQueryMs ?? 0} ms · p95 {m.database.p95QueryMs ?? 0} ms ·{' '}
                {m.database.slowQueries ?? 0} slow
              </Td>
            </Tr>
            {[
              [
                'Search',
                search,
                search?.documentCount != null
                  ? `${search.documentCount.toLocaleString()} documents${search.isIndexing ? ', indexing' : ''}`
                  : '',
              ],
              [
                'Email',
                email,
                email?.domainVerified === false
                  ? 'Sending domain not verified'
                  : email?.domainVerified
                    ? 'Domain verified'
                    : '',
              ],
            ].map(([name, svc, extra]) => {
              const s = svc as MeilisearchHealth | EmailHealth | null;
              return (
                <Tr key={name as string}>
                  <Td className="font-semibold">{name as string}</Td>
                  <Td>
                    {s ? (
                      <StatusPill tone={SERVICE_TONE[s.status] ?? 'neutral'}>{s.status}</StatusPill>
                    ) : (
                      <span className="text-ink-2">Checking…</span>
                    )}
                  </Td>
                  <Td className="text-right tabular">
                    {s && s.status !== 'down' ? `${s.latencyMs} ms` : '—'}
                  </Td>
                  <Td className="text-ink-2">{s?.error ?? (extra as string)}</Td>
                </Tr>
              );
            })}
          </tbody>
        </Table>
      </Section>

      <Section title="Requests">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h3 className="mb-2 text-sm font-semibold">By status code</h3>
            <Bars rows={codes} total={sum(codes)} />
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold">Busiest routes</h3>
            <Bars rows={groups} total={sum(groups)} />
          </div>
          {endpoints.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-semibold">Busiest endpoints</h3>
              <Bars rows={endpoints} total={sum(endpoints)} />
            </div>
          )}
          <div>
            <h3 className="mb-2 text-sm font-semibold">Error types</h3>
            <Bars rows={errorTypes} total={sum(errorTypes)} />
          </div>
        </div>
      </Section>

      <Section title="Storage">
        {!storage ? (
          <p className="text-sm text-ink-2">Reading the bucket…</p>
        ) : storage.error ? (
          <Alert tone="warning">{storage.error}</Alert>
        ) : (
          <div className="grid gap-6 md:grid-cols-[14rem_minmax(0,1fr)]">
            <dl>
              <dt className="text-sm text-ink-2">Total</dt>
              <dd className="font-display text-3xl font-semibold">{storage.totalFormatted}</dd>
              <dd className="mt-1 text-xs text-ink-2">
                {storage.totalObjects?.toLocaleString() ?? '—'} objects in {storage.bucket}
              </dd>
              <dd className="text-xs text-ink-2">
                Read {new Date(storage.queriedAt).toLocaleTimeString()}
              </dd>
            </dl>
            <Bars
              rows={Object.entries(storage.byPrefix).map(([k, v]) => ({
                label: k,
                value: v.bytes,
                shown: `${v.formatted} · ${v.objects.toLocaleString()} files`,
              }))}
              total={storage.totalBytes ?? 0}
            />
          </div>
        )}
      </Section>

      <div className="grid grid-cols-1 gap-x-10 md:grid-cols-2">
        <Section title="Server">
          <dl className="grid grid-cols-[7rem_minmax(0,1fr)] gap-y-1.5 text-sm [&_dd]:break-words">
            <dt className="text-ink-2">Platform</dt>
            <dd>{m.system.platform}</dd>
            <dt className="text-ink-2">CPUs</dt>
            <dd className="tabular">{m.system.cpuCount}</dd>
            <dt className="text-ink-2">Load average</dt>
            <dd className="font-mono tabular">{m.system.loadAvg.join(' · ')}</dd>
            <dt className="text-ink-2">Memory</dt>
            <dd className="tabular">
              {m.memory.systemUsedPct} system · heap {m.memory.heapUsedPct}
            </dd>
            <dt className="text-ink-2">Started</dt>
            <dd>{m.system.startedAt ? new Date(m.system.startedAt).toLocaleString() : '—'}</dd>
          </dl>
        </Section>
        <Section
          title="Recent staff actions"
          action={
            <Link href="/admin/audit" className="text-sm prose-link">
              Audit log
            </Link>
          }
        >
          {activity === null ? (
            <p className="text-sm text-ink-2">Loading…</p>
          ) : activity.length === 0 ? (
            <p className="text-sm text-ink-2">Nothing recent.</p>
          ) : (
            <ul className="text-sm">
              {activity.map((a) => (
                <li key={a.id} className="flex justify-between gap-3 border-b border-rule py-1.5">
                  <span className="min-w-0 truncate">
                    <strong className="font-semibold">{a.actor?.name}</strong>{' '}
                    {a.action.replace(/_/g, ' ').toLowerCase()}{' '}
                    {a.targetName && <span className="text-ink-2">· {a.targetName}</span>}
                  </span>
                  <span className="shrink-0 text-xs text-ink-2">{ago(a.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </>
  );
}
