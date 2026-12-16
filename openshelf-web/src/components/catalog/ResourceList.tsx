import { cn } from '@/lib/utils';
import { ResourceRow } from './ResourceRow';
import { ResourceTile } from './ResourceTile';
import type { CatalogResource } from './types';

interface Props {
  resources: CatalogResource[];
  /** list: rows, in up to three columns on wide screens. grid: tiles. */
  view?: 'list' | 'grid';
  /** Optional extra content per row (e.g. a "Remove from list" button). */
  renderExtra?: (r: CatalogResource) => React.ReactNode;
  headingLevel?: 2 | 3;
  className?: string;
}

export const LIST_CLASSES =
  'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-8 border-t border-rule';
export const GRID_CLASSES =
  'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-8';

export function ResourceList({
  resources,
  view = 'list',
  renderExtra,
  headingLevel,
  className,
}: Props) {
  if (view === 'grid') {
    return (
      <ul className={cn(GRID_CLASSES, className)}>
        {resources.map((r, i) => (
          <li key={r.id}>
            <ResourceTile resource={r} priority={i < 4} headingLevel={headingLevel} />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className={cn(LIST_CLASSES, className)}>
      {resources.map((r) => (
        <li key={r.id} className="border-b border-rule">
          <ResourceRow resource={r} headingLevel={headingLevel}>
            {renderExtra?.(r)}
          </ResourceRow>
        </li>
      ))}
    </ul>
  );
}

export function ResourceListSkeleton({
  view = 'list',
  count = 8,
}: {
  view?: 'list' | 'grid';
  count?: number;
}) {
  const items = Array.from({ length: count });
  if (view === 'grid') {
    return (
      <div className={GRID_CLASSES} aria-busy="true" aria-label="Loading">
        {items.map((_, i) => (
          <ResourceTile key={i} loading />
        ))}
      </div>
    );
  }
  return (
    <div className={LIST_CLASSES} aria-busy="true" aria-label="Loading">
      {items.map((_, i) => (
        <div key={i} className="border-b border-rule">
          <ResourceRow loading />
        </div>
      ))}
    </div>
  );
}
