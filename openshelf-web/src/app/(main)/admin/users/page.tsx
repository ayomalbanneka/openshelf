'use client';
import { useState } from 'react';
import Link from 'next/link';
import { http } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { useAuthStore } from '@/store/auth.store';
import { PageHeader } from '@/components/ui/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { Pagination } from '@/components/ui/Pagination';
import { Sheet } from '@/components/ui/Sheet';
import { StatusPill } from '@/components/ui/StatusPill';
import { Table, THead, Th, Tr, Td, TableMessage } from '@/components/ui/Table';
import {
  SearchBox,
  StatusLine,
  Toolbar,
  shortDate,
  useDebounced,
  usePaged,
} from '@/components/admin/kit';

type Role = 'ADMIN' | 'MODERATOR' | 'USER';
interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  isEmailVerified: boolean;
  createdAt: string;
  country?: string;
  _count: { uploads: number; reviews: number; followers: number };
}

const ROLE_LABEL: Record<Role, string> = { USER: 'Reader', MODERATOR: 'Moderator', ADMIN: 'Admin' };

function Manage({
  user,
  isSelf,
  onChange,
  onDone,
}: {
  user: AdminUser;
  isSelf: boolean;
  onChange: (u: Partial<AdminUser>, message: string) => void;
  onDone: () => void;
}) {
  const [role, setRole] = useState<Role>(user.role);
  const [reason, setReason] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [fieldError, setFieldError] = useState<Record<string, string>>({});

  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    setError('');
    try {
      await fn();
    } catch (err) {
      setError(getErrorMessage(err, 'That didn’t work. Nothing was changed.'));
    } finally {
      setBusy(null);
    }
  };

  const saveRole = () =>
    run('role', async () => {
      const { data } = await http.patch(`/admin/users/${user.id}/role`, { role });
      onChange(
        { role: data.role ?? role },
        `${user.name} is now ${ROLE_LABEL[role as Role].toLowerCase()}.`
      );
    });

  const toggle = () => {
    if (user.isActive && !reason.trim()) {
      setFieldError({ reason: 'Give a reason. It’s emailed to them.' });
      document.getElementById('block-reason')?.focus();
      return;
    }
    run('toggle', async () => {
      const { data } = await http.patch(`/admin/users/${user.id}/toggle`, {
        reason: reason.trim(),
      });
      onChange(
        { isActive: data.isActive },
        data.isActive ? `Unblocked ${user.name}.` : `Blocked ${user.name}.`
      );
      setReason('');
    });
  };

  const send = () => {
    const errs: Record<string, string> = {};
    if (!subject.trim()) errs.subject = 'Add a subject.';
    if (!body.trim()) errs.body = 'Write a message.';
    setFieldError(errs);
    if (Object.keys(errs).length) {
      document.getElementById(errs.subject ? 'msg-subject' : 'msg-body')?.focus();
      return;
    }
    run('mail', async () => {
      await http.post(`/admin/users/${user.id}/message`, {
        subject: subject.trim(),
        message: body.trim(),
      });
      onChange({}, `Emailed ${user.name}.`);
      onDone();
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="font-semibold">{user.name}</p>
        <p className="text-sm text-ink-2 break-all">{user.email}</p>
        <p className="mt-1 text-xs text-ink-2">
          Joined {shortDate(user.createdAt)}
          {!user.isEmailVerified && ' · email not verified'}
        </p>
      </div>
      {error && <Alert tone="error">{error}</Alert>}

      <section className="flex flex-col gap-3">
        <h3 className="font-display text-lg font-semibold">Role</h3>
        {isSelf ? (
          <p className="text-sm text-ink-2">You can’t change your own role.</p>
        ) : (
          <div className="flex items-end gap-2">
            <Field label="Role" id="user-role" hideLabel className="flex-1">
              <Select value={role} onChange={(e) => setRole(e.target.value as Role)}>
                {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABEL[r]}
                  </option>
                ))}
              </Select>
            </Field>
            <Button
              variant="secondary"
              onClick={saveRole}
              disabled={role === user.role || busy === 'role'}
            >
              Save
            </Button>
          </div>
        )}
        {role === 'ADMIN' && user.role !== 'ADMIN' && (
          <p className="text-sm text-warning">
            Admins can change anything, including other admins.
          </p>
        )}
      </section>

      {!isSelf && (
        <section className="flex flex-col gap-3 border-t border-rule pt-5">
          <h3 className="font-display text-lg font-semibold">
            {user.isActive ? 'Block' : 'Blocked'}
          </h3>
          {user.isActive ? (
            <>
              <Field
                label="Reason"
                id="block-reason"
                error={fieldError.reason}
                hint="Emailed to them. They can’t sign in until unblocked."
              >
                <Textarea value={reason} rows={2} onChange={(e) => setReason(e.target.value)} />
              </Field>
              <div>
                <Button variant="danger" onClick={toggle} disabled={busy === 'toggle'}>
                  Block {user.name.split(' ')[0]}
                </Button>
              </div>
            </>
          ) : (
            <div>
              <Button variant="secondary" onClick={toggle} disabled={busy === 'toggle'}>
                Unblock
              </Button>
            </div>
          )}
        </section>
      )}

      <section className="flex flex-col gap-3 border-t border-rule pt-5">
        <h3 className="font-display text-lg font-semibold">Email them</h3>
        <Field label="Subject" id="msg-subject" error={fieldError.subject}>
          <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
        </Field>
        <Field label="Message" id="msg-body" error={fieldError.body}>
          <Textarea value={body} rows={5} onChange={(e) => setBody(e.target.value)} />
        </Field>
        <div>
          <Button variant="secondary" onClick={send} disabled={busy === 'mail'}>
            {busy === 'mail' ? 'Sending…' : 'Send'}
          </Button>
        </div>
      </section>
    </div>
  );
}

export default function UsersAdminPage() {
  const me = useAuthStore((s) => s.user);
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('');
  const search = useDebounced(query);
  const list = usePaged<AdminUser>('/admin/users', { search, role });
  const [managing, setManaging] = useState<AdminUser | null>(null);
  const [status, setStatus] = useState('');

  return (
    <>
      <PageHeader
        eyebrow="People"
        title="Users"
        description={list.items ? `${list.total.toLocaleString()} accounts.` : undefined}
      />
      <Toolbar>
        <SearchBox
          id="user-search"
          label="Search users"
          value={query}
          onChange={setQuery}
          placeholder="Name or email"
        />
        <Field label="Role" id="user-role-filter" hideLabel className="w-full sm:w-44">
          <Select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="">All roles</option>
            <option value="USER">Readers</option>
            <option value="MODERATOR">Moderators</option>
            <option value="ADMIN">Admins</option>
          </Select>
        </Field>
      </Toolbar>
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
      <Table label="Users" minWidth="48rem">
        <THead>
          <tr>
            <Th>Name</Th>
            <Th>Role</Th>
            <Th className="text-right">Uploads</Th>
            <Th className="text-right">Reviews</Th>
            <Th>Status</Th>
            <Th className="text-right">Joined</Th>
            <Th>
              <span className="sr-only">Actions</span>
            </Th>
          </tr>
        </THead>
        <tbody>
          {list.items === null ? (
            <TableMessage colSpan={7}>Loading…</TableMessage>
          ) : list.items.length === 0 ? (
            <TableMessage colSpan={7}>No one matches that.</TableMessage>
          ) : (
            list.items.map((u) => (
              <Tr key={u.id}>
                <Td className="max-w-[16rem]">
                  <Link
                    href={`/user/${u.id}`}
                    className="block truncate font-semibold hover:underline"
                  >
                    {u.name}
                  </Link>
                  <span className="block truncate text-xs text-ink-2">{u.email}</span>
                </Td>
                <Td>{ROLE_LABEL[u.role]}</Td>
                <Td className="text-right tabular">{u._count.uploads}</Td>
                <Td className="text-right tabular">{u._count.reviews}</Td>
                <Td>
                  <StatusPill tone={u.isActive ? 'success' : 'error'}>
                    {u.isActive ? 'Active' : 'Blocked'}
                  </StatusPill>
                </Td>
                <Td className="whitespace-nowrap text-right text-ink-2 tabular">
                  {shortDate(u.createdAt)}
                </Td>
                <Td className="text-right">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setManaging(u)}
                    aria-label={`Manage ${u.name}`}
                  >
                    Manage
                  </Button>
                </Td>
              </Tr>
            ))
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
      <Sheet
        open={!!managing}
        onClose={() => setManaging(null)}
        title="Manage account"
        placement="side"
      >
        {managing && (
          <Manage
            key={managing.id}
            user={managing}
            isSelf={managing.id === me?.id}
            onDone={() => setManaging(null)}
            onChange={(patch, message) => {
              setStatus(message);
              list.mutate((items) =>
                items.map((x) => (x.id === managing.id ? { ...x, ...patch } : x))
              );
              setManaging((m) => (m ? { ...m, ...patch } : m));
            }}
          />
        )}
      </Sheet>
    </>
  );
}
