import { forwardRef, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface IconButtonProps extends Omit<ComponentProps<'button'>, 'aria-label'> {
  /** Required: icon-only controls must have an accessible name. */
  label: string;
  children: ReactNode;
  variant?: 'ghost' | 'outline';
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, children, className, variant = 'ghost', type = 'button', ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'relative inline-flex items-center justify-center shrink-0 size-11 pointer-fine:size-10 rounded-control text-ink',
        'transition-colors duration-100 hover:bg-sunken disabled:opacity-50 disabled:pointer-events-none',
        variant === 'outline' && 'border border-field hover:border-ink bg-surface',
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
});
