import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/*
 * Data tables for admin and dashboards. Comfortable (44 px rows) on touch and
 * below 1024 px, compact (36 px rows) on desktop. The header sticks while the
 * body scrolls. On narrow screens the table scrolls sideways inside a
 * labelled, focusable region so keyboard users can scroll it too.
 */

export function Table({
  label,
  children,
  className,
  minWidth = '40rem',
}: {
  /** Names the scroll region for screen readers, e.g. "Pending resources". */
  label: string;
  children: ReactNode;
  className?: string;
  minWidth?: string;
}) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cn('relative max-w-full overflow-x-auto overscroll-x-contain', className)}
    >
      <table className="w-full border-collapse text-sm" style={{ minWidth }}>
        {children}
      </table>
    </div>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return (
    <thead className="sticky top-0 z-10 bg-surface shadow-[inset_0_-1px_0_var(--rule)]">
      {children}
    </thead>
  );
}

export function Th({ className, ...rest }: ComponentProps<'th'>) {
  return (
    <th
      scope="col"
      className={cn(
        'h-10 lg:pointer-fine:h-9 px-3 text-left align-middle font-mono text-xs font-medium uppercase tracking-[0.04em] text-ink-2 whitespace-nowrap',
        className
      )}
      {...rest}
    />
  );
}

export function Tr({
  className,
  selected,
  ...rest
}: ComponentProps<'tr'> & { selected?: boolean }) {
  return (
    <tr
      aria-selected={selected}
      className={cn(
        'border-b border-rule last:border-b-0 transition-colors duration-100 hover:bg-sunken/60',
        selected && 'bg-highlight/20 hover:bg-highlight/25',
        className
      )}
      {...rest}
    />
  );
}

export function Td({ className, ...rest }: ComponentProps<'td'>) {
  return (
    <td
      className={cn('h-11 lg:pointer-fine:h-9 px-3 py-1.5 align-middle text-ink', className)}
      {...rest}
    />
  );
}

/** A full-width row for "nothing here" or loading inside a table body. */
export function TableMessage({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-3 py-10 text-center text-sm text-ink-2">
        {children}
      </td>
    </tr>
  );
}
