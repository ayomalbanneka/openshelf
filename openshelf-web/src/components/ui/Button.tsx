import Link from 'next/link';
import { forwardRef, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'md' | 'sm';

// Primary is ink with paper text. There is no "brand blue" button.
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-ink text-paper border border-ink hover:bg-ink/90',
  secondary: 'bg-surface text-ink border border-field hover:border-ink',
  ghost: 'bg-transparent text-ink border border-transparent hover:bg-sunken',
  danger: 'bg-surface text-error border border-error/60 hover:border-error',
};

// 44 px on touch screens, a little denser where a mouse is in use.
const SIZES: Record<Size, string> = {
  md: 'min-h-11 pointer-fine:min-h-10 px-4 text-sm gap-2',
  sm: 'min-h-11 pointer-fine:min-h-8 px-3 text-xs gap-1.5',
};

const BASE =
  'inline-flex items-center justify-center rounded-control font-semibold no-underline select-none ' +
  'transition-[background-color,border-color,color,transform] duration-100 active:translate-y-px ' +
  'disabled:opacity-50 disabled:pointer-events-none aria-disabled:opacity-50 aria-disabled:pointer-events-none';

export function buttonClasses({
  variant = 'primary',
  size = 'md',
  block,
  className,
}: { variant?: Variant; size?: Size; block?: boolean; className?: string } = {}) {
  return cn(BASE, VARIANTS[variant], SIZES[size], block && 'w-full', className);
}

interface ButtonProps extends ComponentProps<'button'> {
  variant?: Variant;
  size?: Size;
  block?: boolean;
  icon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, block, icon, className, children, type = 'button', ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      className={buttonClasses({ variant, size, block, className })}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
});

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: Variant;
  size?: Size;
  block?: boolean;
  icon?: ReactNode;
}

export function ButtonLink({
  variant,
  size,
  block,
  icon,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link className={buttonClasses({ variant, size, block, className })} {...rest}>
      {icon}
      {children}
    </Link>
  );
}
