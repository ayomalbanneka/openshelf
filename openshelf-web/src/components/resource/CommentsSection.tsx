'use client';
import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { Comment, type CommentData } from './Comment';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export function CommentsSection({ slug }: { slug: string }) {
  const { user } = useAuthStore();
  const [comments, setComments] = useState<CommentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    api.comments
      .getForResource(slug)
      .then(setComments)
      .catch(() => setLoadFailed(true))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSubmitting(true);
    setPostError(null);
    api.comments
      .create(slug, body)
      .then((comment: CommentData) => {
        setComments((prev) => [comment, ...prev]);
        setBody('');
      })
      .catch((err: unknown) => {
        const data = (err as { response?: { data?: { message?: string } } })?.response?.data;
        setPostError(data?.message ?? "Your comment wasn't posted. Try again.");
      })
      .finally(() => setSubmitting(false));
  };

  // Add a reply to the correct parent in the tree
  const handleReplyAdded = (parentId: string, reply: CommentData) => {
    const addReplyInTree = (comments: CommentData[]): CommentData[] =>
      comments.map((c) => {
        if (c.id === parentId) {
          return { ...c, replies: [...(c.replies || []), reply] };
        }
        if (c.replies && c.replies.length > 0) {
          return { ...c, replies: addReplyInTree(c.replies) };
        }
        return c;
      });

    setComments(addReplyInTree);
  };

  // Update comment body in the tree
  const handleUpdated = (id: string, newBody: string) => {
    const updateInTree = (comments: CommentData[]): CommentData[] =>
      comments.map((c) =>
        c.id === id
          ? { ...c, body: newBody, updatedAt: new Date().toISOString() }
          : { ...c, replies: updateInTree(c.replies || []) }
      );
    setComments(updateInTree);
  };

  // Remove comment or replace with [deleted]
  const handleDeleted = (id: string) => {
    const deleteInTree = (comments: CommentData[]): CommentData[] =>
      comments
        .map((c): CommentData | null => {
          if (c.id === id) {
            // If it has replies, soft-delete
            if (c.replies && c.replies.length > 0) {
              return { ...c, body: '[deleted]' };
            }
            return null;
          }
          return {
            ...c,
            replies: deleteInTree(c.replies || []).filter(Boolean),
          };
        })
        .filter((c): c is CommentData => c !== null);

    setComments(deleteInTree);
  };

  const countAll = (list: CommentData[]): number =>
    list.reduce((n, c) => n + 1 + countAll(c.replies ?? []), 0);
  const totalCount = countAll(comments);

  return (
    <section aria-labelledby="comments-heading" className="cv-auto">
      <h2 id="comments-heading" className="font-display text-2xl font-semibold mb-4">
        Comments
        {totalCount > 0 && (
          <span className="ml-2 font-mono text-sm font-normal text-ink-2">{totalCount}</span>
        )}
      </h2>

      {user ? (
        user.isEmailVerified ? (
          <form onSubmit={handleSubmit} className="mb-8 flex flex-col gap-2">
            <label htmlFor="new-comment" className="sr-only">
              Leave a comment
            </label>
            <textarea
              id="new-comment"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Ask a question or add a note for other readers"
              rows={3}
              aria-invalid={!!postError || undefined}
              aria-describedby={postError ? 'new-comment-error' : undefined}
              className="w-full rounded-control border border-field bg-surface px-3 py-2 text-base resize-y [field-sizing:content]"
            />
            {postError && (
              <p id="new-comment-error" role="alert" className="text-sm text-error">
                {postError}
              </p>
            )}
            <Button
              type="submit"
              size="sm"
              className="self-end"
              disabled={submitting || !body.trim()}
            >
              {submitting ? 'Posting…' : 'Post comment'}
            </Button>
          </form>
        ) : (
          <p className="mb-8 border-l-4 border-highlight bg-sunken px-4 py-3 text-sm">
            <Link href="/verify-email" className="prose-link font-semibold">
              Verify your email
            </Link>{' '}
            to leave a comment.
          </p>
        )
      ) : (
        <p className="mb-8 text-sm text-ink-2">
          <Link
            href={`/login?next=${encodeURIComponent(`/resources/${slug}`)}`}
            className="prose-link font-semibold"
          >
            Sign in
          </Link>{' '}
          to leave a comment.
        </p>
      )}

      {loading ? (
        <div className="flex flex-col gap-4" aria-busy="true">
          {[1, 2].map((i) => (
            <div key={i} className="flex flex-col gap-2">
              <div className="h-4 w-32 rounded-[2px] bg-sunken animate-pulse" />
              <div className="h-14 rounded-[2px] bg-sunken animate-pulse" />
            </div>
          ))}
        </div>
      ) : loadFailed ? (
        <p role="alert" className="border-t border-rule py-6 text-sm text-ink-2">
          Comments didn&apos;t load. Refresh the page to try again.
        </p>
      ) : comments.length === 0 ? (
        <p className="border-t border-rule py-6 text-sm text-ink-2">No comments yet.</p>
      ) : (
        <div className="flex flex-col gap-6 border-t border-rule pt-6">
          {comments.map((comment) => (
            <Comment
              key={comment.id}
              comment={comment}
              slug={slug}
              depth={0}
              onReplyAdded={handleReplyAdded}
              onUpdated={handleUpdated}
              onDeleted={handleDeleted}
            />
          ))}
        </div>
      )}
    </section>
  );
}
