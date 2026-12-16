'use client';
import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { Star } from 'lucide-react';
import { http } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface Review {
  id: string;
  rating: number;
  comment?: string;
  createdAt: string;
  user: { id: string; name: string };
}

function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)}>
      <span className="sr-only">{value} out of 5</span>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden
          className={cn('size-4', n <= value ? 'fill-ink text-ink' : 'text-field')}
        />
      ))}
    </span>
  );
}

/** Rating input as a radio group: arrow keys work, and each choice has a name. */
function StarInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-semibold">Your rating</legend>
      <div className="flex">
        {[1, 2, 3, 4, 5].map((n) => (
          <label
            key={n}
            className="group relative flex size-11 cursor-pointer items-center justify-center"
          >
            <input
              type="radio"
              name="rating"
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
              className="peer sr-only"
            />
            <span className="sr-only">
              {n} star{n === 1 ? '' : 's'}
            </span>
            <Star
              aria-hidden
              className={cn(
                'size-7 rounded-control peer-focus-visible:outline-2 peer-focus-visible:outline-ink',
                n <= value ? 'fill-ink text-ink' : 'text-field group-hover:text-ink-2'
              )}
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ReviewsSection({ slug }: { slug: string }) {
  const user = useAuthStore((s) => s.user);
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    http
      .get(`/resources/${slug}/reviews`)
      .then((r) => setReviews(Array.isArray(r.data) ? r.data : (r.data?.data ?? [])))
      .catch(() => setReviews([]));
  }, [slug]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      setError('Choose a rating from 1 to 5 stars.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const { data } = await http.post(`/resources/${slug}/reviews`, {
        rating,
        comment,
      });
      setReviews((prev) => [data, ...(prev ?? [])]);
      setRating(0);
      setComment('');
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Your review didn’t save. Try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const average =
    reviews && reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : null;

  return (
    <section aria-labelledby="reviews-heading">
      <div className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 id="reviews-heading" className="font-display text-2xl font-semibold">
          Reviews
        </h2>
        {average !== null && (
          <p className="flex items-center gap-2 font-mono text-sm text-ink-2 tabular">
            <Stars value={Math.round(average)} />
            {average.toFixed(1)} · {reviews!.length} {reviews!.length === 1 ? 'review' : 'reviews'}
          </p>
        )}
      </div>

      {user?.isEmailVerified && (
        <form
          onSubmit={submit}
          noValidate
          className="mb-8 flex flex-col gap-3 border-y border-rule py-4"
        >
          <StarInput value={rating} onChange={setRating} />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="review-text" className="text-sm font-semibold">
              Review <span className="font-normal text-ink-2">(optional)</span>
            </label>
            <textarea
              id="review-text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder="Was it clear? Was the scan readable? Did it match the syllabus?"
              className="rounded-control border border-field bg-surface px-3 py-2 text-base"
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-error">
              {error}
            </p>
          )}
          <Button type="submit" size="sm" className="self-start" disabled={submitting}>
            {submitting ? 'Saving…' : 'Post review'}
          </Button>
        </form>
      )}

      {reviews === null ? (
        <div className="h-20 animate-pulse rounded-[2px] bg-sunken" aria-busy="true" />
      ) : reviews.length === 0 ? (
        <p className="border-t border-rule py-6 text-sm text-ink-2">
          No reviews yet.
          {!user && (
            <>
              {' '}
              <Link
                href={`/login?next=${encodeURIComponent(`/resources/${slug}`)}`}
                className="prose-link"
              >
                Sign in
              </Link>{' '}
              to write the first.
            </>
          )}
        </p>
      ) : (
        <ul className="border-t border-rule">
          {reviews.map((review) => (
            <li key={review.id} className="border-b border-rule py-4">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-semibold">{review.user.name}</span>
                <Stars value={review.rating} />
                <time dateTime={review.createdAt} className="font-mono text-xs text-ink-2">
                  {new Date(review.createdAt).toLocaleDateString('en-GB', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </time>
              </div>
              {review.comment && <p className="mt-1 max-w-[65ch] text-base">{review.comment}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
