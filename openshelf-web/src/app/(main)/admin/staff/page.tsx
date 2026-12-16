'use client';
import { useCallback, useEffect, useState } from 'react';
import { http } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { useAuthStore } from '@/store/auth.store';
import { PageHeader } from '@/components/ui/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select } from '@/components/ui/Field';
import { Sheet } from '@/components/ui/Sheet';
import { StatusPill } from '@/components/ui/StatusPill';
import { Table, THead, Th, Tr, Td, TableMessage } from '@/components/ui/Table';
import { ConfirmAction, StatusLine, shortDate } from '@/components/admin/kit';

type StaffRole = 'ADMIN' | 'MODERATOR';
interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
  isActive: boolean;
  createdAt: string;
}
interface Invite {
  id: string;
  email: string;
  role: StaffRole;
  expiresAt: string;
  createdAt: string;
  invitedBy: { name: string };
}

const ROLE: Record<StaffRole, string> = { ADMIN: 'Admin', MODERATOR: 'Moderator' };

function InviteForm({ onSent }: { onSent: (email: string) => void }) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<StaffRole>('MODERATOR');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setEmailError('Enter an email address.');
      document.getElementById('invite-email')?.focus();
      return;
    }
    setBusy(true);
    setError('');
    try {
      await http.post('/admin/staff/invite', { email: email.trim(), role });
      onSent(email.trim());
    } catch (err) {
      setError(getErrorMessage(err, "Couldn't send the invite."));
      setBusy(false);
    }
  };

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      {error && <Alert tone="error">{error}</Alert>}
      <Field label="Email" id="invite-email" error={emailError}>
        <Input
          type="email"
          autoComplete="off"
          inputMode="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setEmailError('');
          }}
        />
      </Field>
      <Field
        label="Role"
        id="invite-role"
        hint={
          role === 'ADMIN'
            ? 'Full access, including users, staff and settings.'
            : 'Can review uploads, handle reports and see quarantine.'
        }
      >
        <Select value={role} onChange={(e) => setRole(e.target.value as StaffRole)}>
          <option value="MODERATOR">Moderator</option>
          <option value="ADMIN">Admin</option>
        </Select>
      </Field>
      <p className="text-sm text-ink-2">
        They get an email with a link to set up their account. The link expires.
      </p>
      <div>
        <Button type="submit" disabled={busy}>
          {busy ? 'Sending…' : 'Send invite'}
        </Button>
      </div>
    </form>
  );
}

export default function StaffPage() {
  const me = useAuthStore((s) => s.user);
  const [staff, setStaff] = useState<StaffMember[] | null>(null);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [inviting, setInviting] = useState(false);
  const [loadedAt, setLoadedAt] = useState(0);

  const load = useCallback(() => {
    http
      .get('/admin/staff')
      .then(({ data }) => {
        setStaff(data.staff ?? []);
        setInvites(data.pendingInvites ?? data.invites ?? []);
        setLoadedAt(Date.now());
        setError('');
      })
      .catch((err) => setError(getErrorMessage(err, "Couldn't load staff.")));
  }, []);
  useEffect(load, [load]);

  const revoke = async (m: StaffMember) => {
    try {
      await http.delete(`/admin/staff/${m.id}/revoke`);
      setStaff((prev) => (prev ?? []).filter((x) => x.id !== m.id));
      setStatus(`${m.name} is a regular reader now and has been signed out.`);
    } catch (err) {
      setStatus(getErrorMessage(err, `Couldn't remove ${m.name}.`));
    }
  };

  const cancel = async (i: Invite) => {
    try {
      await http.delete(`/admin/staff/invites/${i.id}`);
      setInvites((prev) => prev.filter((x) => x.id !== i.id));
      setStatus(`Cancelled the invite to ${i.email}.`);
    } catch (err) {
      setStatus(getErrorMessage(err, "Couldn't cancel that invite."));
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="People"
        title="Staff"
        description="Admins and moderators."
        actions={<Button onClick={() => setInviting(true)}>Invite someone</Button>}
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

      <Table label="Staff" minWidth="36rem">
        <THead>
          <tr>
            <Th>Name</Th>
            <Th>Role</Th>
            <Th>Status</Th>
            <Th className="text-right">Since</Th>
            <Th>
              <span className="sr-only">Actions</span>
            </Th>
          </tr>
        </THead>
        <tbody>
          {staff === null ? (
            <TableMessage colSpan={5}>Loading…</TableMessage>
          ) : (
            staff.map((m) => (
              <Tr key={m.id}>
                <Td>
                  <span className="font-semibold">{m.name}</span>
                  {m.id === me?.id && <span className="ml-1.5 text-xs text-ink-2">(you)</span>}
                  <span className="block text-xs text-ink-2">{m.email}</span>
                </Td>
                <Td>{ROLE[m.role]}</Td>
                <Td>
                  <StatusPill tone={m.isActive ? 'success' : 'error'}>
                    {m.isActive ? 'Active' : 'Blocked'}
                  </StatusPill>
                </Td>
                <Td className="whitespace-nowrap text-right text-ink-2 tabular">
                  {shortDate(m.createdAt)}
                </Td>
                <Td className="text-right">
                  {m.id !== me?.id && (
                    <ConfirmAction
                      label="Remove"
                      name={m.name}
                      question="Remove staff access and sign them out?"
                      onConfirm={() => revoke(m)}
                    />
                  )}
                </Td>
              </Tr>
            ))
          )}
        </tbody>
      </Table>

      {invites.length > 0 && (
        <section aria-labelledby="invites" className="mt-10">
          <h2 id="invites" className="mb-3 font-display text-xl font-semibold">
            Invites not yet accepted
          </h2>
          <Table label="Pending invites" minWidth="36rem">
            <THead>
              <tr>
                <Th>Email</Th>
                <Th>Role</Th>
                <Th>Invited by</Th>
                <Th className="text-right">Expires</Th>
                <Th>
                  <span className="sr-only">Actions</span>
                </Th>
              </tr>
            </THead>
            <tbody>
              {invites.map((i) => {
                const expired = new Date(i.expiresAt).getTime() < loadedAt;
                return (
                  <Tr key={i.id}>
                    <Td className="font-semibold">{i.email}</Td>
                    <Td>{ROLE[i.role]}</Td>
                    <Td className="text-ink-2">{i.invitedBy?.name}</Td>
                    <Td className="whitespace-nowrap text-right tabular">
                      {expired ? (
                        <StatusPill tone="neutral">Expired</StatusPill>
                      ) : (
                        <span className="text-ink-2">{shortDate(i.expiresAt)}</span>
                      )}
                    </Td>
                    <Td className="text-right">
                      <ConfirmAction
                        label="Cancel"
                        name={`invite to ${i.email}`}
                        question="Cancel this invite?"
                        confirmLabel="Cancel invite"
                        onConfirm={() => cancel(i)}
                      />
                    </Td>
                  </Tr>
                );
              })}
            </tbody>
          </Table>
        </section>
      )}

      <Sheet
        open={inviting}
        onClose={() => setInviting(false)}
        title="Invite staff"
        placement="center"
      >
        {inviting && (
          <InviteForm
            onSent={(email) => {
              setInviting(false);
              setStatus(`Invite sent to ${email}.`);
              load();
            }}
          />
        )}
      </Sheet>
    </>
  );
}
