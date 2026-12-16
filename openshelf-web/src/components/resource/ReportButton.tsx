'use client';
import { useState } from 'react';
import { http } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { Sheet } from '@/components/ui/Sheet';
import { Button } from '@/components/ui/Button';

const REASONS = [
  { value: 'SPAM', label: 'Spam or advertising' },
  { value: 'COPYRIGHT', label: 'Copyright violation' },
  { value: 'INAPPROPRIATE', label: 'Inappropriate content' },
  { value: 'MISINFORMATION', label: 'Misinformation' },
  { value: 'BROKEN_FILE', label: 'Broken or unreadable file' },
  { value: 'OTHER', label: 'Other' },
];

/** Report a resource to the moderators. */
export function ReportDialog({
  slug,
  open,
  onClose,
}: {
  slug: string;
  open: boolean;
  onClose: () => void;
}) {
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const close = () => {
    onClose();
    setReason('');
    setDetails('');
    setError('');
    setDone(false);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) return setError('Choose the reason that fits best.');
    setLoading(true);
    setError('');
    try {
      await http.post(`/resources/${slug}/report`, { reason, details });
      setDone(true);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'The report didn’t go through. Try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sheet
      open={open}
      onClose={close}
      title={done ? 'Report sent' : 'Report this resource'}
      placement="center"
    >
      {done ? (
        <div className="flex flex-col gap-4 p-4">
          <p className="text-base">Thanks. A moderator will look at it, usually within a day.</p>
          <Button onClick={close} variant="secondary" className="self-start">
            Close
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-4 p-4" noValidate>
          <fieldset aria-describedby={error ? 'report-error' : undefined}>
            <legend className="mb-2 text-sm font-semibold">What&rsquo;s wrong?</legend>
            <div className="flex flex-col">
              {REASONS.map((r) => (
                <label
                  key={r.value}
                  className="flex min-h-11 cursor-pointer items-center gap-3 border-b border-rule text-base last:border-b-0"
                >
                  <input
                    type="radio"
                    name="reason"
                    value={r.value}
                    checked={reason === r.value}
                    onChange={() => setReason(r.value)}
                    className="size-5 accent-[var(--ink)]"
                  />
                  {r.label}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="report-details" className="text-sm font-semibold">
              Details <span className="font-normal text-ink-2">(optional)</span>
            </label>
            <textarea
              id="report-details"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={3}
              className="rounded-control border border-field bg-surface px-3 py-2 text-base"
            />
          </div>
          {error && (
            <p id="report-error" role="alert" className="text-sm text-error">
              {error}
            </p>
          )}
          <div className="flex gap-3">
            <Button type="submit" disabled={loading}>
              {loading ? 'Sending…' : 'Send report'}
            </Button>
            <Button variant="ghost" onClick={close}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </Sheet>
  );
}
