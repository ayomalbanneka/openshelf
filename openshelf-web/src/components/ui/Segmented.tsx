import Link from 'next/link';
import { cn } from '@/lib/utils';

export interface SegmentItem {
  value: string;
  label: string;
  count?: number;
  href?: string;
}

const ITEM =
  'inline-flex min-h-11 pointer-fine:min-h-9 shrink-0 items-center gap-2 rounded-control border px-3 text-sm font-semibold whitespace-nowrap transition-colors duration-100';
const ON = 'border-ink bg-ink text-paper';
const OFF = 'border-rule bg-surface text-ink hover:border-ink';

/**
 * A row of mutually exclusive filters ("All · Pending · Banned"). Links when
 * each item has an href (state in the URL), otherwise buttons with
 * aria-pressed. Scrolls sideways on phones rather than wrapping.
 */
export function Segmented({
  items,
  value,
  onChange,
  label,
  className,
}: {
  items: SegmentItem[];
  value: string;
  onChange?: (value: string) => void;
  label: string;
  className?: string;
}) {
  return (
    <nav aria-label={label} className={cn('-mx-4 px-4 sm:mx-0 sm:px-0', className)}>
      <ul className="no-scrollbar flex gap-2 overflow-x-auto py-0.5">
        {items.map((item) => {
          const active = item.value === value;
          const content = (
            <>
              {item.label}
              {item.count !== undefined && (
                <span
                  className={cn(
                    'tabular font-mono text-xs',
                    active ? 'text-paper/80' : 'text-ink-2'
                  )}
                >
                  {item.count}
                </span>
              )}
            </>
          );
          return (
            <li key={item.value}>
              {item.href ? (
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(ITEM, active ? ON : OFF)}
                >
                  {content}
                </Link>
              ) : (
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange?.(item.value)}
                  className={cn(ITEM, active ? ON : OFF)}
                >
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
