'use client';
import { forwardRef, useState, type ComponentProps, type ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/Field';

/** The title block every auth screen starts with. */
export function AuthHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="mb-7">
      {eyebrow && (
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.08em] text-ink-2">{eyebrow}</p>
      )}
      <h1 className="font-display text-3xl font-semibold tracking-tight">{title}</h1>
      {children && <div className="mt-2 text-base text-ink-2">{children}</div>}
    </header>
  );
}

/** "or" between the OAuth buttons and the email form. */
export function OrDivider({ children = 'or use your email' }: { children?: ReactNode }) {
  return (
    <div className="my-6 flex items-center gap-3 text-xs text-ink-2" role="separator">
      <span className="h-px flex-1 bg-rule" />
      {children}
      <span className="h-px flex-1 bg-rule" />
    </div>
  );
}

/**
 * Password field with a show/hide toggle. Seeing what you typed replaces the
 * "confirm password" field: one field less to fill on a phone keyboard, and
 * typos get caught before submit instead of after.
 */
export const PasswordInput = forwardRef<HTMLInputElement, Omit<ComponentProps<'input'>, 'type'>>(
  function PasswordInput({ className, ...rest }, ref) {
    const [visible, setVisible] = useState(false);
    return (
      <div className="relative">
        <Input
          ref={ref}
          type={visible ? 'text' : 'password'}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className={cn('pr-12', className)}
          {...rest}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-control text-ink-2 hover:text-ink"
        >
          {visible ? (
            <EyeOff className="size-5" aria-hidden />
          ) : (
            <Eye className="size-5" aria-hidden />
          )}
        </button>
      </div>
    );
  }
);

/**
 * A six-digit code as one field, not six boxes: paste works anywhere, phones
 * offer the code from the SMS/email (autocomplete=one-time-code), and screen
 * readers hear one input instead of six.
 */
export const CodeInput = forwardRef<
  HTMLInputElement,
  Omit<ComponentProps<'input'>, 'onChange' | 'value'> & {
    value: string;
    onChange: (value: string) => void;
  }
>(function CodeInput({ value, onChange, className, ...rest }, ref) {
  return (
    <Input
      ref={ref}
      type="text"
      inputMode="numeric"
      autoComplete="one-time-code"
      pattern="[0-9]*"
      maxLength={6}
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
      placeholder="000000"
      className={cn(
        'min-h-14 pointer-fine:min-h-14 text-center font-mono text-2xl sm:text-2xl tracking-[0.5em] pl-[0.5em] tabular placeholder:text-ink-2/40',
        className
      )}
      {...rest}
    />
  );
});
