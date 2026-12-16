import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Tone = 'info' | 'success' | 'warning' | 'error';

const TONES: Record<Tone, { icon: typeof Info; className: string }> = {
  info: { icon: Info, className: 'border-rule bg-sunken text-ink' },
  success: { icon: CircleCheck, className: 'border-success/40 bg-success/8 text-ink' },
  warning: { icon: TriangleAlert, className: 'border-warning/45 bg-warning/10 text-ink' },
  error: { icon: CircleAlert, className: 'border-error/45 bg-error/8 text-ink' },
};
const ICON_COLOUR: Record<Tone, string> = {
  info: 'text-ink-2',
  success: 'text-success',
  warning: 'text-warning',
  error: 'text-error',
};

/**
 * A message inside the page, never a toast: form errors, "check your inbox",
 * a warning before a destructive action. Errors are announced (role=alert),
 * everything else politely (role=status).
 */
export function Alert({
  tone = 'info',
  title,
  children,
  action,
  className,
}: {
  tone?: Tone;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  const { icon: Icon, className: toneClass } = TONES[tone];
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('flex gap-3 rounded-control border px-4 py-3', toneClass, className)}
    >
      <Icon
        aria-hidden
        className={cn('mt-0.5 size-5 shrink-0', ICON_COLOUR[tone])}
        strokeWidth={2}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
        {title && <p className="font-semibold">{title}</p>}
        {children && (
          <div className="text-ink-2 [&_a]:font-semibold [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-2">
            {children}
          </div>
        )}
        {action && <div className="mt-1">{action}</div>}
      </div>
    </div>
  );
}
