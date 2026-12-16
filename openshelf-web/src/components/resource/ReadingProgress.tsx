'use client';
import { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import type { Resource } from '@/types';

interface Progress {
  id: string;
  currentPage: number;
  totalPages?: number;
  percentage: number;
  isCompleted: boolean;
  lastReadAt: string;
}

const FIELD =
  'h-11 pointer-fine:h-9 w-20 rounded-control border border-field bg-surface px-2 text-center text-base tabular';

function formatTime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h} h ${m} min`;
  return `${m} min ${s} s`;
}

export function ReadingProgress({ resource }: { resource: Resource }) {
  const { user } = useAuthStore();
  const [progress, setProgress] = useState<Progress | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(resource.pageCount || 0);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalTime, setTotalTime] = useState(resource.duration || 0);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isPageBased = ['BOOK', 'DOCUMENT', 'EXAM_PAPER', 'COURSE'].includes(resource.type);
  const isTimeBased = resource.type === 'AUDIO';

  useEffect(() => {
    if (!user) return;
    api.progress
      .get(resource.id)
      .then((data: Progress | null) => {
        if (data) {
          setProgress(data);
          setCurrentPage(data.currentPage || 0);
          setTotalPages(data.totalPages || resource.pageCount || 0);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, resource.id, resource.pageCount]);

  useEffect(
    () => () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    },
    []
  );

  const send = (payload: Record<string, number>) => {
    setSaving(true);
    setSaveFailed(false);
    return api.progress
      .update(resource.id, payload)
      .then((updated: Progress) => {
        setProgress(updated);
        return updated;
      })
      .catch(() => {
        setSaveFailed(true);
        return null;
      })
      .finally(() => setSaving(false));
  };

  // Typing a page number saves after a short pause rather than on every key.
  const saveSoon = (page: number, pages: number, time: number) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      send(
        isPageBased
          ? { currentPage: page, totalPages: pages }
          : { currentTime: time, totalTime: totalTime }
      );
    }, 800);
  };

  const markComplete = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    send(
      isPageBased ? { currentPage: totalPages, totalPages } : { currentTime: totalTime, totalTime }
    ).then((updated) => {
      if (!updated) return;
      if (isPageBased) setCurrentPage(totalPages);
      else setCurrentTime(totalTime);
    });
  };

  const reset = () => {
    send(isPageBased ? { currentPage: 0, totalPages } : { currentTime: 0, totalTime }).then(
      (updated) => {
        if (!updated) return;
        setCurrentPage(0);
        setCurrentTime(0);
      }
    );
  };

  if (!user || (!isPageBased && !isTimeBased)) return null;
  if (loading) return <div aria-hidden className="h-28 animate-pulse rounded-[2px] bg-sunken" />;

  const pct = Math.max(0, Math.min(100, progress?.percentage ?? 0));
  const completed = progress?.isCompleted ?? pct >= 100;
  const canComplete = isPageBased ? totalPages > 0 : totalTime > 0;

  return (
    <section
      aria-labelledby="progress-heading"
      className={cn(
        'flex flex-col gap-4 rounded-control border p-4',
        completed ? 'border-success/50 bg-surface' : 'border-rule bg-surface'
      )}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="progress-heading" className="text-sm font-semibold">
          {completed ? 'You finished this' : 'Your progress'}
        </h2>
        <p className="text-xs text-ink-2" aria-live="polite">
          {saving
            ? 'Saving…'
            : progress?.lastReadAt
              ? `Last opened ${new Date(progress.lastReadAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                })}`
              : null}
        </p>
      </div>

      <div>
        <div aria-hidden className="h-1.5 w-full overflow-hidden rounded-full bg-sunken">
          <div
            className={cn(
              'h-full rounded-full transition-[width] duration-300',
              completed ? 'bg-success' : 'bg-ink'
            )}
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-1 text-xs text-ink-2">
          <span className="tabular">{Math.round(pct)}%</span> done
        </p>
      </div>

      {isPageBased && !completed && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <label htmlFor="progress-page">On page</label>
          <input
            id="progress-page"
            type="number"
            inputMode="numeric"
            min={0}
            max={totalPages || undefined}
            value={currentPage || ''}
            onChange={(e) => {
              const val = Number(e.target.value);
              setCurrentPage(val);
              saveSoon(val, totalPages, currentTime);
            }}
            placeholder="0"
            className={FIELD}
          />
          <label htmlFor="progress-total">of</label>
          <input
            id="progress-total"
            type="number"
            inputMode="numeric"
            min={1}
            value={totalPages || ''}
            onChange={(e) => {
              const val = Number(e.target.value);
              setTotalPages(val);
              saveSoon(currentPage, val, currentTime);
            }}
            placeholder={resource.pageCount ? String(resource.pageCount) : '?'}
            className={FIELD}
          />
        </div>
      )}

      {isTimeBased && !completed && (
        <div className="flex flex-col gap-2">
          <label htmlFor="progress-time" className="text-sm">
            Listened to <span className="tabular">{formatTime(currentTime)}</span>
            {totalTime ? (
              <>
                {' '}
                of <span className="tabular">{formatTime(totalTime)}</span>
              </>
            ) : null}
          </label>
          <input
            id="progress-time"
            type="range"
            min={0}
            max={totalTime || 100}
            value={currentTime}
            onChange={(e) => {
              const val = Number(e.target.value);
              setCurrentTime(val);
              saveSoon(currentPage, totalPages, val);
            }}
            className="w-full accent-ink"
          />
          {!resource.duration && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <label htmlFor="progress-duration">Length in minutes</label>
              <input
                id="progress-duration"
                type="number"
                inputMode="numeric"
                min={1}
                value={totalTime ? Math.round(totalTime / 60) : ''}
                onChange={(e) => setTotalTime(Number(e.target.value) * 60)}
                className={FIELD}
              />
            </div>
          )}
        </div>
      )}

      {saveFailed && (
        <p role="alert" className="text-sm text-error">
          Your progress wasn&apos;t saved. Check your connection; it will try again on your next
          change.
        </p>
      )}

      <div>
        {completed ? (
          <Button size="sm" variant="ghost" onClick={reset} disabled={saving}>
            Start again
          </Button>
        ) : (
          <Button
            size="sm"
            variant="secondary"
            onClick={markComplete}
            disabled={saving || !canComplete}
          >
            Mark as finished
          </Button>
        )}
      </div>
    </section>
  );
}
