import { cn } from '@/lib/utils';

/** Reading progress. Fills once with a scaleX transform (no animated width). */
export function ProgressBar({
  value,
  label,
  className,
}: {
  value: number;
  label: string;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      className={cn(
        'h-1.5 w-full overflow-hidden rounded-full bg-sunken ring-1 ring-inset ring-rule',
        className
      )}
    >
      <div
        className="h-full w-full origin-left bg-ink transition-transform duration-500 ease-[var(--ease-in-ui)] [transform:scaleX(var(--p))] starting:[transform:scaleX(0)]"
        style={{ '--p': pct / 100 } as React.CSSProperties}
      />
    </div>
  );
}
