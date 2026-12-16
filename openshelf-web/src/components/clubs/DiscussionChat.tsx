'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUp, ChevronLeft } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { Container } from '@/components/ui/Container';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/shell/Avatar';

interface Author {
  id: string;
  name: string;
  avatarUrl?: string;
}

interface Comment {
  id: string;
  body: string;
  createdAt: string;
  author: Author;
}

interface Discussion {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  author: Author;
  resource?: { id: string; title: string; slug: string; type: string };
  _count: { comments: number };
}

const when = (iso: string) =>
  new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

function Message({
  author,
  at,
  body,
  you,
}: {
  author: Author;
  at: string;
  body: string;
  you: boolean;
}) {
  return (
    <article className="flex gap-3 py-3">
      <Avatar
        name={author.name}
        src={author.avatarUrl}
        className="mt-0.5 size-8 shrink-0 text-sm"
      />
      <div className="min-w-0 flex-1">
        <header className="flex flex-wrap items-baseline gap-x-2">
          <Link href={`/user/${author.id}`} className="text-sm font-semibold hover:underline">
            {author.name}
          </Link>
          {you && <span className="text-xs text-ink-2">(you)</span>}
          <time dateTime={at} className="text-xs text-ink-2">
            {when(at)}
          </time>
        </header>
        <p className="mt-0.5 whitespace-pre-wrap break-words text-base leading-relaxed">{body}</p>
      </div>
    </article>
  );
}

export function DiscussionChat({
  clubSlug,
  discussionId,
  discussion,
}: {
  clubSlug: string;
  discussionId: string;
  discussion: Discussion;
}) {
  const { user } = useAuthStore();
  const pathname = usePathname();
  const [comments, setComments] = useState<Comment[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [isMember, setIsMember] = useState(false);
  const [body, setBody] = useState('');
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!user) return;
    api.clubs
      .getMembership(clubSlug)
      .then((d) => setIsMember(d.isMember))
      .catch(() => {});
  }, [user, clubSlug]);

  useEffect(() => {
    api.clubs
      .getComments(clubSlug, discussionId)
      .then(setComments)
      .catch(() => setLoadFailed(true));
  }, [clubSlug, discussionId]);

  const send = async () => {
    const text = body.trim();
    if (!text || posting) return;
    setPosting(true);
    setError('');
    try {
      const c = await api.clubs.createComment(clubSlug, discussionId, text);
      setComments((prev) => [...(prev ?? []), c]);
      setBody('');
      // Only jump to the end after you post, never on load: the opening post comes first.
      requestAnimationFrame(() => endRef.current?.scrollIntoView({ block: 'nearest' }));
      inputRef.current?.focus();
    } catch (err) {
      setError(getErrorMessage(err, "Couldn't send. Your reply is still in the box."));
    } finally {
      setPosting(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter sends where there's a physical keyboard; on phones it adds a line.
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (e.key === 'Enter' && !e.shiftKey && !coarse && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    }
  };

  const count = comments?.length ?? discussion._count.comments;

  return (
    <Container size="reading" className="flex min-h-[calc(100dvh-8rem)] flex-col pt-6 sm:pt-10">
      <Link
        href={`/clubs/${clubSlug}`}
        className="-ml-1 mb-4 inline-flex min-h-11 w-fit items-center gap-1 text-sm text-ink-2 hover:text-ink"
      >
        <ChevronLeft className="size-4" aria-hidden />
        Back to the club
      </Link>

      <header className="border-b border-rule pb-5">
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          {discussion.title}
        </h1>
        <div className="mt-1">
          <Message
            author={discussion.author}
            at={discussion.createdAt}
            body={discussion.body}
            you={user?.id === discussion.author.id}
          />
        </div>
        {discussion.resource && (
          <p className="text-sm text-ink-2">
            About{' '}
            <Link href={`/resources/${discussion.resource.slug}`} className="prose-link">
              {discussion.resource.title}
            </Link>
          </p>
        )}
      </header>

      <section aria-labelledby="replies-heading" className="flex-1 pt-4">
        <h2 id="replies-heading" className="font-mono text-xs uppercase text-ink-2 tabular">
          {count} {count === 1 ? 'reply' : 'replies'}
        </h2>
        {loadFailed ? (
          <Alert tone="error" className="mt-3">
            Couldn&apos;t load replies. Refresh to try again.
          </Alert>
        ) : comments === null ? (
          <div aria-busy="true" className="mt-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="my-3 h-14 animate-pulse rounded-control bg-sunken/60" />
            ))}
          </div>
        ) : comments.length === 0 ? (
          <p className="py-6 text-base text-ink-2">No replies yet.</p>
        ) : (
          <div role="log" aria-live="polite" className="divide-y divide-rule">
            {comments.map((c) => (
              <Message
                key={c.id}
                author={c.author}
                at={c.createdAt}
                body={c.body}
                you={user?.id === c.author.id}
              />
            ))}
          </div>
        )}
        <div ref={endRef} />
      </section>

      {/* Pinned to the bottom of the screen, above the phone tab bar. */}
      <div className="sticky bottom-[calc(var(--tabbar-h)+env(safe-area-inset-bottom))] z-20 -mx-4 mt-6 border-t border-rule bg-paper px-4 py-3 sm:bottom-0 sm:mx-0 sm:px-0">
        {!user ? (
          <p className="text-sm text-ink-2">
            <Link href={`/login?next=${encodeURIComponent(pathname)}`} className="prose-link">
              Sign in
            </Link>{' '}
            to reply.
          </p>
        ) : !isMember ? (
          <p className="text-sm text-ink-2">
            <Link href={`/clubs/${clubSlug}`} className="prose-link">
              Join the club
            </Link>{' '}
            to reply.
          </p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            {error && (
              <p role="alert" className="mb-2 text-sm text-error">
                {error}
              </p>
            )}
            <div className="flex items-end gap-2">
              <label htmlFor="reply" className="sr-only">
                Reply
              </label>
              <textarea
                ref={inputRef}
                id="reply"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Write a reply"
                rows={1}
                aria-describedby="reply-hint"
                className="field-sizing-content max-h-40 min-h-11 flex-1 resize-none rounded-control border border-field bg-surface px-3 py-2.5 text-base text-ink placeholder:text-ink-2 focus-visible:border-ink focus-visible:shadow-[0_0_0_3px_var(--highlight)] focus-visible:outline-none"
              />
              <Button
                type="submit"
                disabled={posting || !body.trim()}
                aria-label="Send reply"
                className="w-11 px-0"
              >
                <ArrowUp className="size-5" aria-hidden />
              </Button>
            </div>
            <p id="reply-hint" className="mt-1 hidden text-xs text-ink-2 pointer-fine:block">
              Enter to send, Shift+Enter for a new line.
            </p>
          </form>
        )}
      </div>
    </Container>
  );
}
