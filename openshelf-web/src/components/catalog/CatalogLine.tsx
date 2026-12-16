import { Fragment } from 'react';
import { cn } from '@/lib/utils';
import { catalogParts } from '@/lib/resource-meta';

type Source = Parameters<typeof catalogParts>[0];

/**
 * Metadata set like a call number: BOOK · EN · 2019 · 312 pp · 4.2 MB.
 * Mono with tabular digits, so lists line up and scan quickly.
 */
export function CatalogLine({
  resource,
  size = true,
  className,
}: {
  resource: Source;
  size?: boolean;
  className?: string;
}) {
  const parts = catalogParts(resource, { size });
  // relative: the sr-only labels are absolutely positioned, and without a
  // containing block here they escape a truncated line and widen the page.
  return (
    <p
      className={cn(
        'relative font-mono text-xs uppercase tracking-[0.02em] text-ink-2 tabular',
        className
      )}
    >
      {parts.map((p, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <>
              <span aria-hidden className="px-1 opacity-60">
                ·
              </span>
              {/* Lines may only break between parts, never inside "12 pp". A zero-width
                  space rather than <wbr>, which Chromium honours even under nowrap. */}
              {'\u200B'}
            </>
          )}
          <abbr title={p.label} className="no-underline whitespace-nowrap">
            <span aria-hidden>{p.text}</span>
            <span className="sr-only">{p.label}</span>
          </abbr>
          {i < parts.length - 1 && <span className="sr-only">, </span>}
        </Fragment>
      ))}
    </p>
  );
}
