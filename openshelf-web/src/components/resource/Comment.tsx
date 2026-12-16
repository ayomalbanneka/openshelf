'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export interface CommentData {
  id: string;
  body: string;
  createdAt: string;
  updatedAt: string;
  authorId: string;
  author: { id: string; name: string; avatarUrl?: string };
  replies: CommentData[];
}

interface Props {
  comment: CommentData;
  slug: string;
  depth?: number;
  onReplyAdded: (parentId: string, reply: CommentData) => void;
  onUpdated: (id: string, body: string) => void;
  onDeleted: (id: string) => void;
}

type Mode = 'idle' | 'replying' | 'editing' | 'deleting';

const ACTION =
  'min-h-11 pointer-fine:min-h-8 text-xs font-semibold text-ink-2 underline-offset-3 hover:text-ink hover:underline';

function messageFrom(err: unknown, fallback: string) {
  const data = (err as { response?: { data?: { message?: string } } })?.response?.data;
  return data?.message ?? fallback;
}

export function Comment({ comment, slug, depth = 0, onReplyAdded, onUpdated, onDeleted }: Props) {
  const { user } = useAuthStore();
  const [mode, setMode] = useState<Mode>('idle');
  const [replyBody, setReplyBody] = useState('');
  const [editBody, setEditBody] = useState(comment.body);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isDeleted = comment.body === '[deleted]';
  const isAuthor = user?.id === comment.authorId;
  const isPrivileged = user?.role === 'ADMIN' || user?.role === 'MODERATOR';
  // Threads stop at three levels so replies stay readable on a phone.
  const canReply = depth < 2;
  const wasEdited = comment.updatedAt !== comment.createdAt;
  const errorId = `comment-${comment.id}-error`;

  const switchTo = (next: Mode) => {
    setError(null);
    setMode(next);
  };

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyBody.trim()) return;
    setBusy(true);
    setError(null);
    api.comments
      .create(slug, replyBody, comment.id)
      .then((reply: CommentData) => {
        onReplyAdded(comment.id, reply);
        setReplyBody('');
        setMode('idle');
      })
      .catch((err) => setError(messageFrom(err, "Your reply wasn't posted. Try again.")))
      .finally(() => setBusy(false));
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editBody.trim()) return;
    setBusy(true);
    setError(null);
    api.comments
      .update(comment.id, editBody)
      .then(() => {
        onUpdated(comment.id, editBody);
        setMode('idle');
      })
      .catch((err) => setError(messageFrom(err, "Your changes weren't saved. Try again.")))
      .finally(() => setBusy(false));
  };

  const handleDelete = () => {
    setBusy(true);
    setError(null);
    api.comments
      .delete(comment.id)
      .then(() => onDeleted(comment.id))
      .catch((err) => {
        setError(messageFrom(err, "The comment wasn't deleted. Try again."));
        setMode('idle');
      })
      .finally(() => setBusy(false));
  };

  const posted = new Date(comment.createdAt);

  return (
    <article
      aria-label={isDeleted ? 'Deleted comment' : `Comment by ${comment.author.name}`}
      className={cn('flex gap-3', depth > 0 && 'mt-4')}
    >
      <span
        aria-hidden
        className={cn(
          'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold',
          isDeleted ? 'bg-sunken text-ink-2' : 'bg-ink text-paper'
        )}
      >
        {isDeleted ? '·' : comment.author.name.charAt(0).toUpperCase()}
      </span>

      <div className="min-w-0 flex-1">
        <p className="mb-1 text-sm">
          {isDeleted ? (
            <span className="text-ink-2">Deleted</span>
          ) : (
            <Link href={`/user/${comment.author.id}`} className="font-semibold hover:underline">
              {comment.author.name}
            </Link>
          )}{' '}
          <span className="text-xs text-ink-2">
            <time dateTime={comment.createdAt} title={posted.toLocaleString()}>
              {formatTimeAgo(comment.createdAt)}
            </time>
            {wasEdited && !isDeleted && ', edited'}
          </span>
        </p>

        {mode === 'editing' ? (
          <form onSubmit={handleEdit} className="mb-2 flex flex-col gap-2">
            <label htmlFor={`edit-${comment.id}`} className="sr-only">
              Edit your comment
            </label>
            <textarea
              id={`edit-${comment.id}`}
              value={editBody}
              onChange={(e) => setEditBody(e.target.value)}
              rows={3}
              aria-invalid={!!error || undefined}
              aria-describedby={error ? errorId : undefined}
              className="w-full resize-y rounded-control border border-field bg-surface px-3 py-2 text-base [field-sizing:content]"
              autoFocus
            />
            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={busy || !editBody.trim()}>
                {busy ? 'Saving…' : 'Save'}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setEditBody(comment.body);
                  switchTo('idle');
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <p
            className={cn(
              'mb-1 whitespace-pre-line break-words text-base leading-relaxed',
              isDeleted && 'italic text-ink-2'
            )}
          >
            {isDeleted ? 'This comment was deleted.' : comment.body}
          </p>
        )}

        {error && (
          <p id={errorId} role="alert" className="mb-1 text-sm text-error">
            {error}
          </p>
        )}

        {!isDeleted && mode === 'deleting' && (
          <div
            role="group"
            aria-label="Confirm delete"
            className="flex flex-wrap items-center gap-2"
          >
            <span className="text-sm">Delete this comment?</span>
            <Button size="sm" variant="danger" onClick={handleDelete} disabled={busy} autoFocus>
              {busy ? 'Deleting…' : 'Delete'}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => switchTo('idle')}>
              Keep it
            </Button>
          </div>
        )}

        {!isDeleted && (mode === 'idle' || mode === 'replying') && (
          <div className="flex items-center gap-4">
            {user && canReply && (
              <button
                type="button"
                className={ACTION}
                aria-expanded={mode === 'replying'}
                onClick={() => switchTo(mode === 'replying' ? 'idle' : 'replying')}
              >
                Reply
              </button>
            )}
            {isAuthor && (
              <button type="button" className={ACTION} onClick={() => switchTo('editing')}>
                Edit
              </button>
            )}
            {(isAuthor || isPrivileged) && (
              <button
                type="button"
                className={cn(ACTION, 'hover:text-error')}
                onClick={() => switchTo('deleting')}
              >
                Delete
              </button>
            )}
          </div>
        )}

        {mode === 'replying' && user && (
          <form onSubmit={handleReply} className="mt-2 flex flex-col gap-2">
            <label htmlFor={`reply-${comment.id}`} className="sr-only">
              Reply to {comment.author.name}
            </label>
            <textarea
              id={`reply-${comment.id}`}
              value={replyBody}
              onChange={(e) => setReplyBody(e.target.value)}
              placeholder={`Reply to ${comment.author.name}`}
              rows={2}
              aria-invalid={!!error || undefined}
              aria-describedby={error ? errorId : undefined}
              className="w-full resize-y rounded-control border border-field bg-surface px-3 py-2 text-base [field-sizing:content]"
              autoFocus
            />
            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={busy || !replyBody.trim()}>
                {busy ? 'Posting…' : 'Post reply'}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setReplyBody('');
                  switchTo('idle');
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        {comment.replies?.length > 0 && (
          <div className="mt-2 border-l-2 border-rule pl-4">
            {comment.replies.map((reply) => (
              <Comment
                key={reply.id}
                comment={reply}
                slug={slug}
                depth={depth + 1}
                onReplyAdded={onReplyAdded}
                onUpdated={onUpdated}
                onDeleted={onDeleted}
              />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  if (hours < 24) return `${hours} h ago`;
  if (days < 7) return `${days} d ago`;
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
