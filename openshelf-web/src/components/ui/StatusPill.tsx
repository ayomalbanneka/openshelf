import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type StatusTone = 'neutral' | 'success' | 'warning' | 'error' | 'info';

const DOT: Record<StatusTone, string> = {
  neutral: 'bg-ink-2',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
  info: 'bg-type-book',
};

/**
 * A status as text with a coloured dot: "Pending", "Published", "Banned".
 * The word carries the meaning; colour only repeats it.
 */
export function StatusPill({
  tone = 'neutral',
  children,
  className,
}: {
  tone?: StatusTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-rule bg-surface px-2 py-0.5 text-xs font-semibold text-ink',
        className
      )}
    >
      <span aria-hidden className={cn('size-1.5 rounded-full', DOT[tone])} />
      {children}
    </span>
  );
}
