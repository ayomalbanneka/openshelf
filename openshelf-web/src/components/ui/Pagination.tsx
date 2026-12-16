import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  currentPage: number;
  totalPages: number;
  onPageChange?: (page: number) => void; // client-side
  buildUrl?: (page: number) => string; // server-side (links)
  className?: string;
}

const CELL =
  'inline-flex min-h-11 min-w-11 pointer-fine:min-h-10 pointer-fine:min-w-10 items-center justify-center rounded-control font-mono text-sm tabular';

function pageList(current: number, total: number) {
  const pages: (number | 'gap')[] = [];
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || Math.abs(i - current) <= 1) pages.push(i);
    else if (pages[pages.length - 1] !== 'gap') pages.push('gap');
  }
  return pages;
}

export function Pagination({ currentPage, totalPages, onPageChange, buildUrl, className }: Props) {
  if (totalPages <= 1) return null;

  const item = (
    page: number,
    children: React.ReactNode,
    opts: { label?: string; rel?: string } = {}
  ) => {
    const active = page === currentPage;
    const cls = cn(
      CELL,
      active ? 'bg-ink text-paper' : 'border border-rule bg-surface text-ink hover:border-ink',
      opts.label && 'gap-1 px-3 font-sans font-semibold'
    );
    if (buildUrl) {
      return (
        <Link
          href={buildUrl(page)}
          className={cls}
          aria-current={active ? 'page' : undefined}
          aria-label={opts.label ? undefined : `Page ${page}`}
          rel={opts.rel}
          scroll
        >
          {children}
        </Link>
      );
    }
    return (
      <button
        type="button"
        onClick={() => onPageChange?.(page)}
        className={cls}
        aria-current={active ? 'page' : undefined}
        aria-label={opts.label ? undefined : `Page ${page}`}
      >
        {children}
      </button>
    );
  };

  return (
    <nav aria-label="Pages" className={cn('flex justify-center pt-6', className)}>
      <ul className="flex flex-wrap items-center gap-1.5">
        {currentPage > 1 && (
          <li>
            {item(
              currentPage - 1,
              <>
                <ChevronLeft className="size-4" aria-hidden />
                Previous
              </>,
              { label: 'Previous', rel: 'prev' }
            )}
          </li>
        )}
        {pageList(currentPage, totalPages).map((p, i) =>
          p === 'gap' ? (
            <li key={`gap-${i}`} aria-hidden className="px-1 text-ink-2 max-sm:hidden">
              …
            </li>
          ) : (
            <li key={p} className="max-sm:[&:not(:has([aria-current]))]:hidden">
              {item(p, p)}
            </li>
          )
        )}
        {currentPage < totalPages && (
          <li>
            {item(
              currentPage + 1,
              <>
                Next
                <ChevronRight className="size-4" aria-hidden />
              </>,
              { label: 'Next', rel: 'next' }
            )}
          </li>
        )}
      </ul>
    </nav>
  );
}
