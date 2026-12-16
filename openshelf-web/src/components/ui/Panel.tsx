import type { FormEventHandler, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * A bordered section of a page: settings groups, admin cards, forms. No
 * shadow and no lift; the rule line is the edge. `flush` drops the body
 * padding for tables and lists that run edge to edge.
 */
export function Panel({
  title,
  description,
  actions,
  children,
  footer,
  flush,
  as: Tag = 'section',
  headingLevel = 2,
  className,
  id,
  onSubmit,
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  flush?: boolean;
  as?: 'section' | 'div' | 'form';
  headingLevel?: 2 | 3;
  className?: string;
  id?: string;
  /** With as="form". */
  onSubmit?: FormEventHandler<HTMLFormElement>;
}) {
  const H = `h${headingLevel}` as const;
  return (
    <Tag
      id={id}
      onSubmit={onSubmit as never}
      noValidate={Tag === 'form' ? true : undefined}
      className={cn('rounded-control border border-rule bg-surface min-w-0', className)}
      aria-labelledby={title && id ? `${id}-title` : undefined}
    >
      {(title || actions) && (
        <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b border-rule px-4 py-3 sm:px-5">
          <div className="min-w-0">
            {title && (
              <H id={id ? `${id}-title` : undefined} className="font-display text-lg font-semibold">
                {title}
              </H>
            )}
            {description && <p className="mt-0.5 text-sm text-ink-2">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={cn(!flush && 'p-4 sm:p-5')}>{children}</div>
      {footer && (
        <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-rule bg-sunken/50 px-4 py-3 sm:px-5">
          {footer}
        </footer>
      )}
    </Tag>
  );
}
