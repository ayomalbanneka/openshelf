'use client';
import { useState } from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Field, Select } from '@/components/ui/Field';
import { Pagination } from '@/components/ui/Pagination';
import { StatusPill, type StatusTone } from '@/components/ui/StatusPill';
import { Table, THead, Th, Tr, Td, TableMessage } from '@/components/ui/Table';
import { Toolbar, usePaged } from '@/components/admin/kit';

interface AuditLog {
  id: string;
  action: string;
  targetType: string;
  targetId: string;
  targetName: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  actor: { id: string; name: string; role: string };
}

// Tone says whether something was added, changed or removed. The label carries the meaning.
const ACTIONS: Record<string, [string, StatusTone]> = {
  RESOURCE_PUBLISHED: ['Published', 'success'],
  RESOURCE_REJECTED: ['Rejected', 'error'],
  RESOURCE_DELETED: ['Deleted', 'error'],
  RESOURCE_EDITED: ['Edited', 'info'],
  USER_ROLE_CHANGED: ['Role changed', 'warning'],
  USER_ACTIVATED: ['Unblocked', 'success'],
  USER_DEACTIVATED: ['Blocked', 'error'],
  USER_MESSAGED: ['Emailed', 'info'],
  STAFF_INVITED: ['Staff invited', 'info'],
  STAFF_PROMOTED: ['Staff added', 'success'],
  STAFF_REVOKED: ['Staff removed', 'error'],
  STAFF_INVITE_CANCELLED: ['Invite cancelled', 'neutral'],
  REPORT_RESOLVED: ['Report resolved', 'success'],
  REPORT_DISMISSED: ['Report dismissed', 'neutral'],
  CLUB_DELETED: ['Club deleted', 'error'],
  CATEGORY_CREATED: ['Category added', 'success'],
  CATEGORY_DELETED: ['Category deleted', 'error'],
  TAG_DELETED: ['Tag deleted', 'error'],
};

const TARGETS: [string, string][] = [
  ['Resource', 'Resources'],
  ['User', 'Users'],
  ['Club', 'Clubs'],
  ['Category', 'Categories'],
  ['Tag', 'Tags'],
  ['StaffInvite', 'Staff invites'],
  ['Report', 'Reports'],
];

const when = (iso: string) =>
  new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

export default function AuditPage() {
  const [action, setAction] = useState('');
  const [targetType, setTargetType] = useState('');
  const list = usePaged<AuditLog>('/admin/audit', { action, targetType }, 30);

  return (
    <>
      <PageHeader
        eyebrow="People"
        title="Audit log"
        description="Every staff action, newest first. Entries can’t be edited or removed."
      />
      <Toolbar>
        <Field label="Action" id="audit-action" hideLabel className="w-full sm:w-52">
          <Select value={action} onChange={(e) => setAction(e.target.value)}>
            <option value="">All actions</option>
            {Object.entries(ACTIONS).map(([k, [label]]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Applies to" id="audit-target" hideLabel className="w-full sm:w-44">
          <Select value={targetType} onChange={(e) => setTargetType(e.target.value)}>
            <option value="">Everything</option>
            {TARGETS.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </Select>
        </Field>
        {(action || targetType) && (
          <Button
            variant="ghost"
            onClick={() => {
              setAction('');
              setTargetType('');
            }}
          >
            Clear filters
          </Button>
        )}
      </Toolbar>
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
      <Table label="Audit log" minWidth="46rem">
        <THead>
          <tr>
            <Th>When</Th>
            <Th>Who</Th>
            <Th>Action</Th>
            <Th>On</Th>
            <Th>Details</Th>
          </tr>
        </THead>
        <tbody>
          {list.items === null ? (
            <TableMessage colSpan={5}>Loading…</TableMessage>
          ) : list.items.length === 0 ? (
            <TableMessage colSpan={5}>No entries match.</TableMessage>
          ) : (
            list.items.map((l) => {
              const [label, tone] = ACTIONS[l.action] ?? [
                l.action.replace(/_/g, ' ').toLowerCase(),
                'neutral',
              ];
              const meta = l.metadata && Object.keys(l.metadata).length > 0 ? l.metadata : null;
              return (
                <Tr key={l.id}>
                  <Td className="whitespace-nowrap text-ink-2 tabular">
                    <time dateTime={l.createdAt}>{when(l.createdAt)}</time>
                  </Td>
                  <Td className="whitespace-nowrap">{l.actor?.name ?? 'System'}</Td>
                  <Td>
                    <StatusPill tone={tone}>{label}</StatusPill>
                  </Td>
                  <Td className="max-w-[16rem]">
                    <span className="block truncate">{l.targetName ?? l.targetId}</span>
                    <span className="text-xs text-ink-2">{l.targetType}</span>
                  </Td>
                  <Td className="max-w-[18rem]">
                    {meta ? (
                      <details>
                        <summary className="cursor-pointer text-sm underline underline-offset-2">
                          Show
                        </summary>
                        <dl className="mt-1 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 font-mono text-xs">
                          {Object.entries(meta).map(([k, v]) => (
                            <div key={k} className="contents">
                              <dt className="text-ink-2">{k}</dt>
                              <dd className="break-words">
                                {typeof v === 'string' ? v : JSON.stringify(v)}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </details>
                    ) : (
                      <span className="text-ink-2">—</span>
                    )}
                  </Td>
                </Tr>
              );
            })
          )}
        </tbody>
      </Table>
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
