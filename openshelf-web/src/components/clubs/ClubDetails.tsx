'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Lock, Plus } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { Container } from '@/components/ui/Container';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Sheet } from '@/components/ui/Sheet';
import { Field, Input, Textarea } from '@/components/ui/Field';
import { EmptyState } from '@/components/catalog/EmptyState';
import { Avatar } from '@/components/shell/Avatar';

interface Member {
  role: string;
  joinedAt: string;
  user: { id: string; name: string; avatarUrl?: string };
}

interface Discussion {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  author: { id: string; name: string };
  resource?: { id: string; title: string; slug: string; type: string };
  _count: { comments: number };
}

interface Club {
  id: string;
  name: string;
  slug: string;
  description?: string;
  isPublic: boolean;
  createdBy: { id: string; name: string };
  members: Member[];
  _count: { members: number; discussions: number };
}

const MEMBER_PREVIEW = 12;

const day = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

function NewDiscussionSheet({
  open,
  onClose,
  slug,
  onPosted,
}: {
  open: boolean;
  onClose: () => void;
  slug: string;
  onPosted: (d: Discussion) => void;
}) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [errors, setErrors] = useState<{ title?: string; body?: string }>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next = {
      title: title.trim() ? undefined : 'Add a title.',
      body: body.trim() ? undefined : 'Say a little about what you want to discuss.',
    };
    setErrors(next);
    if (next.title || next.body) {
      document.getElementById(next.title ? 'disc-title' : 'disc-body')?.focus();
      return;
    }
    setBusy(true);
    setError('');
    try {
      const d = await api.clubs.createDiscussion(slug, { title: title.trim(), body: body.trim() });
      onPosted(d);
      setTitle('');
      setBody('');
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, "Couldn't post. Try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="New discussion"
      placement="center"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="new-discussion" disabled={busy}>
            {busy ? 'Posting…' : 'Post'}
          </Button>
        </div>
      }
    >
      <form id="new-discussion" noValidate onSubmit={submit} className="flex flex-col gap-4">
        {error && <Alert tone="error">{error}</Alert>}
        <Field label="Title" id="disc-title" error={errors.title}>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={140} />
        </Field>
        <Field label="Opening post" id="disc-body" error={errors.body}>
          <Textarea value={body} onChange={(e) => setBody(e.target.value)} rows={6} />
        </Field>
      </form>
    </Sheet>
  );
}

export function ClubDetail({ club }: { club: Club }) {
  const { user } = useAuthStore();
  const pathname = usePathname();
  const [role, setRole] = useState<string | null>(null);
  const [members, setMembers] = useState(club._count.members);
  const [busy, setBusy] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [error, setError] = useState('');
  const [discussions, setDiscussions] = useState<Discussion[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [composing, setComposing] = useState(false);

  useEffect(() => {
    if (!user) return;
    api.clubs
      .getMembership(club.slug)
      .then((d) => setRole(d.isMember ? (d.role ?? 'MEMBER') : null))
      .catch(() => {});
  }, [user, club.slug]);

  useEffect(() => {
    api.clubs
      .getDiscussions(club.slug)
      .then(setDiscussions)
      .catch(() => setLoadFailed(true));
  }, [club.slug]);

  const isMember = role !== null;
  const isOwner = role === 'OWNER';

  const join = async () => {
    setBusy(true);
    setError('');
    try {
      await api.clubs.join(club.slug);
      setRole('MEMBER');
      setMembers((c) => c + 1);
    } catch (err) {
      setError(getErrorMessage(err, "Couldn't join. Try again."));
    } finally {
      setBusy(false);
    }
  };

  const leave = async () => {
    setBusy(true);
    setError('');
    try {
      await api.clubs.leave(club.slug);
      setRole(null);
      setMembers((c) => c - 1);
      setConfirmLeave(false);
    } catch (err) {
      setError(getErrorMessage(err, "Couldn't leave. Try again."));
    } finally {
      setBusy(false);
    }
  };

  let action: React.ReactNode;
  if (!user) {
    action = (
      <ButtonLink href={`/login?next=${encodeURIComponent(pathname)}`}>Sign in to join</ButtonLink>
    );
  } else if (isOwner) {
    action = <p className="text-sm text-ink-2">You run this club.</p>;
  } else if (!isMember) {
    action = (
      <Button onClick={join} disabled={busy}>
        {busy ? 'Joining…' : 'Join club'}
      </Button>
    );
  } else if (confirmLeave) {
    action = (
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-ink-2">Leave {club.name}?</span>
        <Button variant="danger" size="sm" onClick={leave} disabled={busy}>
          Leave
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setConfirmLeave(false)}>
          Stay
        </Button>
      </div>
    );
  } else {
    action = (
      <Button variant="secondary" onClick={() => setConfirmLeave(true)}>
        Leave club
      </Button>
    );
  }

  return (
    <Container className="py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="mb-3 text-sm">
        <Link href="/clubs" className="text-ink-2 hover:text-ink hover:underline">
          Clubs
        </Link>
      </nav>
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-rule pb-6">
        <div className="min-w-0 max-w-[65ch]">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {club.name}
          </h1>
          {club.description && <p className="mt-2 text-base text-ink-2">{club.description}</p>}
          <p className="mt-3 text-sm text-ink-2">
            {!club.isPublic && (
              <span className="font-semibold">
                <Lock className="mr-1 inline size-3.5 align-[-2px]" aria-hidden />
                Private ·{' '}
              </span>
            )}
            <span className="tabular">
              {members.toLocaleString()} {members === 1 ? 'member' : 'members'}
            </span>
            {' · Started by '}
            <Link href={`/user/${club.createdBy.id}`} className="prose-link">
              {club.createdBy.name}
            </Link>
          </p>
        </div>
        <div>{action}</div>
      </header>

      {error && (
        <Alert tone="error" className="mt-6">
          {error}
        </Alert>
      )}

      <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <section aria-labelledby="disc-heading" className="min-w-0">
          <div className="mb-3 flex items-center justify-between gap-4">
            <h2 id="disc-heading" className="font-display text-2xl font-semibold">
              Discussions
            </h2>
            {isMember && (
              <Button size="sm" variant="secondary" onClick={() => setComposing(true)}>
                <Plus className="size-4" aria-hidden />
                New discussion
              </Button>
            )}
          </div>

          {loadFailed ? (
            <Alert tone="error">Couldn&apos;t load discussions. Refresh to try again.</Alert>
          ) : discussions === null ? (
            <div aria-busy="true" className="border-t border-rule">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-24 animate-pulse border-b border-rule bg-sunken/50" />
              ))}
            </div>
          ) : discussions.length === 0 ? (
            <EmptyState
              action={
                isMember ? (
                  <Button onClick={() => setComposing(true)}>Start a discussion</Button>
                ) : undefined
              }
            >
              {isMember
                ? 'Nobody has started a discussion yet.'
                : 'No discussions yet. Join to start one.'}
            </EmptyState>
          ) : (
            <ul className="border-t border-rule">
              {discussions.map((d) => (
                <li key={d.id} className="relative border-b border-rule py-4 hover:bg-sunken/50">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-semibold leading-snug">
                      <Link
                        href={`/clubs/${club.slug}/discussions/${d.id}`}
                        className="stretched-link hover:underline"
                      >
                        {d.title}
                      </Link>
                    </h3>
                    <span className="shrink-0 font-mono text-xs text-ink-2 tabular">
                      {d._count.comments} {d._count.comments === 1 ? 'reply' : 'replies'}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-2">{d.body}</p>
                  <p className="mt-1.5 text-xs text-ink-2">
                    {d.author.name} · {day(d.createdAt)}
                    {d.resource && (
                      <>
                        {' · On '}
                        {/* Sits above the row's stretched link. */}
                        <Link
                          href={`/resources/${d.resource.slug}`}
                          className="relative z-10 prose-link"
                        >
                          {d.resource.title}
                        </Link>
                      </>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside aria-labelledby="members-heading" className="lg:border-l lg:border-rule lg:pl-8">
          <h2 id="members-heading" className="mb-3 font-display text-xl font-semibold">
            Members
          </h2>
          <ul className="flex flex-col">
            {club.members.slice(0, MEMBER_PREVIEW).map((m) => (
              <li key={m.user.id}>
                <Link
                  href={`/user/${m.user.id}`}
                  className="flex min-h-11 items-center gap-3 rounded-control py-1 hover:bg-sunken/60"
                >
                  <Avatar name={m.user.name} src={m.user.avatarUrl} className="size-8 text-sm" />
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                    {m.user.name}
                  </span>
                  {m.role !== 'MEMBER' && (
                    <span className="text-xs capitalize text-ink-2">{m.role.toLowerCase()}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
          {members > MEMBER_PREVIEW && (
            <p className="mt-2 text-sm text-ink-2">
              and {(members - MEMBER_PREVIEW).toLocaleString()} more
            </p>
          )}
        </aside>
      </div>

      {isMember && (
        <NewDiscussionSheet
          open={composing}
          onClose={() => setComposing(false)}
          slug={club.slug}
          onPosted={(d) => setDiscussions((prev) => [d, ...(prev ?? [])])}
        />
      )}
    </Container>
  );
}
