import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * One number with its label, for dashboards. If it links somewhere the whole
 * tile is the link. `attention` marks numbers that mean work is waiting.
 */
export function Stat({
  label,
  value,
  note,
  href,
  attention,
  className,
}: {
  label: string;
  value: ReactNode;
  note?: ReactNode;
  href?: string;
  attention?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'relative flex flex-col rounded-control border bg-surface p-4',
        attention
          ? 'border-warning/60 shadow-[inset_4px_0_0_var(--status-warning)]'
          : 'border-rule',
        href && 'transition-colors duration-100 hover:border-ink',
        className
      )}
    >
      {/* The link sits outside the <dl>, which may only hold dt/dd groups. */}
      <dl>
        <dt className="text-sm font-semibold text-ink-2">{label}</dt>
        <dd className="mt-1 font-display text-3xl font-semibold leading-none text-ink tabular">
          {value}
        </dd>
        {note && <dd className="mt-2 text-xs text-ink-2">{note}</dd>}
      </dl>
      {href && (
        <Link
          href={href}
          className="absolute inset-0 rounded-control"
          aria-label={`${label}: view`}
        />
      )}
    </div>
  );
}
