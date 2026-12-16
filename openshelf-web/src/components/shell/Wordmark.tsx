import { cn } from '@/lib/utils';

/** Ink wordmark with one highlighter stroke under "Shelf". */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'font-display text-[1.375rem] font-semibold tracking-tight text-ink leading-none',
        className
      )}
    >
      Open
      <span className="bg-[linear-gradient(transparent_58%,var(--highlight)_58%,var(--highlight)_92%,transparent_92%)] px-px">
        Shelf
      </span>
    </span>
  );
}
